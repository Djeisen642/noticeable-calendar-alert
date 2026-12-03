mod oauth;

use tauri::{
    menu::{IsMenuItem, Menu, MenuItem, PredefinedMenuItem},
    tray::TrayIconBuilder,
    Emitter, Manager, Runtime, WebviewWindow,
};

/// Holds the single tray auth item so the frontend can relabel it as the
/// sign-in state changes (e.g. flip to "Sign out" after a successful sign-in).
struct AuthMenuItem(MenuItem<tauri::Wry>);

/// Holds the two disabled status lines at the top of the tray menu so the
/// frontend can keep them current (connection/sync health + next meeting).
struct StatusMenuItems {
    connection: MenuItem<tauri::Wry>,
    meeting: MenuItem<tauri::Wry>,
}

/// Relabel the tray auth item to reflect the current sign-in state.
///
/// The frontend owns the auth state and the label text (see `lib/tray.ts`); we
/// just apply it. `MenuItem` exposes `set_text` but not per-item visibility, so
/// a single toggling item is how we avoid showing sign-in *and* sign-out at once.
#[tauri::command]
fn set_auth_menu_label(label: String, item: tauri::State<'_, AuthMenuItem>) -> Result<(), String> {
    item.0.set_text(label).map_err(|err| err.to_string())
}

/// Update the two disabled tray status lines. Text is composed in the frontend
/// (see `formatTrayStatus` in `lib/tray.ts`); we only apply it here.
#[tauri::command]
fn set_tray_status(
    connection: String,
    meeting: String,
    items: tauri::State<'_, StatusMenuItems>,
) -> Result<(), String> {
    items
        .connection
        .set_text(connection)
        .map_err(|err| err.to_string())?;
    items
        .meeting
        .set_text(meeting)
        .map_err(|err| err.to_string())
}

/// Park the overlay on the right edge of the largest connected display, or the
/// OS primary ("main") monitor when enumeration fails.
#[tauri::command]
fn position_overlay(window: WebviewWindow) -> Result<(), String> {
    position_overlay_right(&window);
    Ok(())
}

/// Toggle mouse click-through for a window.
///
/// When `enabled` is `true`, the window ignores cursor events so clicks pass
/// through to whatever is underneath. The frontend turns this OFF while the
/// speech bubble is visible (so "Join Call" is clickable) and back ON once the
/// character walks away.
#[tauri::command]
fn set_click_through(window: WebviewWindow, enabled: bool) -> Result<(), String> {
    window
        .set_ignore_cursor_events(enabled)
        .map_err(|err| err.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default();
    // First, per the plugin's docs: a second launch hands off to this copy and
    // exits. There is nothing for it to show (the overlay appears for meetings,
    // not on demand), so the hand-off is simply the second copy going away.
    #[cfg(desktop)]
    let builder = builder.plugin(tauri_plugin_single_instance::init(|_app, _argv, _cwd| {}));

    builder
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            position_overlay,
            set_click_through,
            set_auth_menu_label,
            set_tray_status,
            oauth::oauth_capture,
            oauth::token_save,
            oauth::token_load,
            oauth::token_clear,
        ])
        .setup(|app| {
            // A calendar alert that isn't running misses the meeting. Register
            // before anything else can fail, and don't let a registry write
            // take the app down — the tray still works if launch-at-login
            // couldn't be set. Idempotent, and rewritten every launch so the
            // entry tracks wherever this copy was installed.
            #[cfg(windows)]
            if let Err(err) = enable_launch_at_login(&app.package_info().name) {
                eprintln!("Could not enable launch at login: {err}");
            }

            // On macOS this is a menu-bar-only utility: keep it out of the Dock
            // and the app switcher by running as an Accessory app. Without this
            // the app shows a Dock icon in addition to the tray item.
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            // --- System tray ---------------------------------------------------
            // Two disabled status lines (kept current via `set_tray_status`) sit
            // above a single item that toggles between sign-in and sign-out. The
            // frontend relabels that item via `set_auth_menu_label` as the state
            // changes, so the menu never shows both actions at once.
            let status_conn =
                MenuItem::with_id(app, "status_conn", "Not signed in", false, None::<&str>)?;
            let status_meeting = MenuItem::with_id(
                app,
                "status_meeting",
                "Sign in to see meetings",
                false,
                None::<&str>,
            )?;
            let separator = PredefinedMenuItem::separator(app)?;
            let auth_item =
                MenuItem::with_id(app, "auth", "Sign in with Google", true, None::<&str>)?;
            let sync_item = MenuItem::with_id(app, "sync", "Sync now", true, None::<&str>)?;
            let show_item = MenuItem::with_id(app, "show", "Test Overlay", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(
                app,
                &[
                    &status_conn as &dyn IsMenuItem<tauri::Wry>,
                    &status_meeting,
                    &separator,
                    &auth_item,
                    &sync_item,
                    &show_item,
                    &quit_item,
                ],
            )?;

            // Keep handles to the mutable items so the update commands can reach
            // them after setup returns.
            app.manage(AuthMenuItem(auth_item.clone()));
            app.manage(StatusMenuItems {
                connection: status_conn.clone(),
                meeting: status_meeting.clone(),
            });

            let mut tray = TrayIconBuilder::with_id("main-tray")
                .tooltip("Noticeable Calendar Alert")
                .menu(&menu)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "quit" => app.exit(0),
                    "auth" => {
                        // The overlay webview decides sign-in vs sign-out from
                        // its own state and runs the interactive OAuth flow.
                        let _ = app.emit("google-auth-toggle", ());
                    }
                    "sync" => {
                        // Force an immediate calendar refresh, bypassing the
                        // adaptive poll timer. The webview owns the fetch.
                        let _ = app.emit("sync-now", ());
                    }
                    "show" => {
                        // Preview the overlay with placeholder content. The
                        // webview owns the present sequence (and showing the
                        // window via `showOverlay`), so just signal it — merely
                        // showing the window here would reveal an empty overlay.
                        let _ = app.emit("test-overlay", ());
                    }
                    _ => {}
                });

            // The icon set is generated via `npm run tauri icon` and isn't
            // committed, so degrade gracefully instead of panicking if absent.
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }

            tray.build(app)?;

            // --- Overlay window ------------------------------------------------
            // The window is declared (hidden) in tauri.conf.json. Park it on the
            // right edge of the largest connected monitor and start in
            // click-through mode.
            if let Some(overlay) = app.get_webview_window("overlay") {
                position_overlay_right(&overlay);
                let _ = overlay.set_ignore_cursor_events(true);
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

/// Register the running executable under `HKCU\...\Run`, the same key Task
/// Tracker uses. HKCU, not HKLM, so this needs no elevation. The value name is
/// the product name, which is what Windows shows in Startup Apps.
///
/// Removing the entry is deliberately not offered: Windows' own Startup Apps
/// toggle disables it without deleting the value, and deleting it here would
/// undo that on the next launch.
#[cfg(windows)]
fn enable_launch_at_login(product_name: &str) -> Result<(), String> {
    let exe = std::env::current_exe().map_err(|err| err.to_string())?;
    let path = exe.to_str().ok_or("install path is not valid Unicode")?;

    let key = windows_registry::CURRENT_USER
        .create("Software\\Microsoft\\Windows\\CurrentVersion\\Run")
        .map_err(|err| err.to_string())?;
    key.set_string(product_name, path)
        .map_err(|err| err.to_string())
}

/// Anchor the overlay against the right edge of the best available display.
fn position_overlay_right<R: Runtime>(window: &tauri::WebviewWindow<R>) {
    let Ok(size) = window.outer_size() else {
        return;
    };

    let Some(monitor) = target_monitor(window) else {
        return;
    };

    let screen_pos = monitor.position();
    let screen_size = monitor.size();
    // Offset by the monitor's own origin, not just its size — monitors to the
    // left of or above the primary display sit at negative/nonzero
    // coordinates, and ignoring that would misplace the overlay off-screen.
    let x = screen_pos.x + (screen_size.width as i32 - size.width as i32).max(0);
    let y = screen_pos.y + (screen_size.height as i32 - size.height as i32).max(0);

    let _ = window.set_position(tauri::PhysicalPosition::new(x, y));
}

/// Largest display first (often the external monitor), then the OS primary
/// ("main" monitor), then whatever display currently owns the window.
fn target_monitor<R: Runtime>(window: &tauri::WebviewWindow<R>) -> Option<tauri::Monitor> {
    largest_monitor(window)
        .or_else(|| window.primary_monitor().ok().flatten())
        .or_else(|| window.current_monitor().ok().flatten())
}

/// Pick the connected monitor with the greatest pixel area (width × height).
///
/// On a tie (e.g. two identical monitors), `max_by_key` returns the *last*
/// maximal element, so which one wins depends on OS enumeration order — not
/// guaranteed stable across launches. Harmless in practice since "largest" is
/// ambiguous anyway when sizes match, but worth knowing if the overlay ever
/// seems to swap sides on an identical dual-monitor setup.
fn largest_monitor<R: Runtime>(window: &tauri::WebviewWindow<R>) -> Option<tauri::Monitor> {
    let monitors = window.available_monitors().ok()?;
    monitors
        .into_iter()
        .max_by_key(|monitor| monitor_pixel_area(monitor.size()))
}

fn monitor_pixel_area(size: &tauri::PhysicalSize<u32>) -> u64 {
    u64::from(size.width) * u64::from(size.height)
}
