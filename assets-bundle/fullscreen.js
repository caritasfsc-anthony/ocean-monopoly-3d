const root = document.documentElement;
const focusClass = "game-focus";

export function nativeFullscreen() {
  return document.fullscreenElement || document.webkitFullscreenElement;
}

export function canFullscreen() {
  const enabled = document.fullscreenEnabled ?? document.webkitFullscreenEnabled;
  return enabled !== false &&
    typeof (root.requestFullscreen || root.webkitRequestFullscreen) === "function";
}

function updateControls() {
  const focus = root.classList.contains(focusClass);
  const active = focus || Boolean(nativeFullscreen());
  const label = focus ? "退出專注模式" : active ? "退出全螢幕" :
    canFullscreen() ? "全螢幕模式" : "專注模式";
  for (const id of ["startFullscreenBtn", "fullscreenBtn"]) {
    const button = document.getElementById(id);
    button.title = label;
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-pressed", String(active));
    if (id === "startFullscreenBtn") button.textContent = "⛶ " + label;
  }
  document.getElementById("landscapeBtnLabel").textContent =
    canFullscreen() && !active ? "轉橫向並全螢幕" : "橫放手機遊玩";
}

export async function enterFullscreen() {
  if (nativeFullscreen() || root.classList.contains(focusClass)) return;
  if (canFullscreen()) {
    try {
      if (root.requestFullscreen) {
        await root.requestFullscreen({ navigationUI: "hide" });
      } else {
        root.webkitRequestFullscreen();
      }
      return;
    } catch {
      // Keep the control usable when the browser denies the native request.
    }
  }
  root.classList.add(focusClass);
  updateControls();
}

export async function toggleFullscreen() {
  if (root.classList.contains(focusClass)) {
    root.classList.remove(focusClass);
    updateControls();
  } else if (nativeFullscreen()) {
    try {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      await exit.call(document);
    } catch {
      updateControls();
    }
  } else {
    await enterFullscreen();
  }
}

document.addEventListener("fullscreenchange", updateControls);
document.addEventListener("webkitfullscreenchange", updateControls);
updateControls();
