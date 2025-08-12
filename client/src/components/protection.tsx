import { useEffect } from "react";

export function Protection() {
  useEffect(() => {
    // Disable right-click context menu
    const disableRightClick = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    // Disable keyboard shortcuts
    const disableKeyShortcuts = (e: KeyboardEvent) => {
      // Disable F12, Ctrl+Shift+I, Ctrl+U, Ctrl+Shift+J, Ctrl+Shift+C
      if (
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J" || e.key === "C")) ||
        (e.ctrlKey && e.key === "u") ||
        (e.ctrlKey && e.key === "U")
      ) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    // Disable text selection
    const disableSelection = () => {
      document.body.style.userSelect = "none";
      document.body.style.webkitUserSelect = "none";
      document.body.style.mozUserSelect = "none";
      document.body.style.msUserSelect = "none";
    };

    // Console warning
    const showConsoleWarning = () => {
      console.log(
        "%cCảnh báo!",
        "color: red; font-size: 50px; font-weight: bold;"
      );
      console.log(
        "%cĐây là tính năng dành cho nhà phát triển. Nếu ai đó yêu cầu bạn sao chép/dán thứ gì đó ở đây, đó có thể là hành vi lừa đảo.",
        "color: red; font-size: 16px;"
      );
      console.log(
        "%c© 2025 Ng Chien Thang. Bảo lưu mọi quyền.",
        "color: blue; font-size: 14px; font-weight: bold;"
      );
    };

    // Clear console periodically
    const clearConsole = () => {
      console.clear();
      showConsoleWarning();
    };

    // Apply protections
    document.addEventListener("contextmenu", disableRightClick);
    document.addEventListener("keydown", disableKeyShortcuts);
    disableSelection();
    showConsoleWarning();

    // Clear console every 5 seconds
    const interval = setInterval(clearConsole, 5000);

    // Cleanup
    return () => {
      document.removeEventListener("contextmenu", disableRightClick);
      document.removeEventListener("keydown", disableKeyShortcuts);
      clearInterval(interval);
    };
  }, []);

  return null;
}