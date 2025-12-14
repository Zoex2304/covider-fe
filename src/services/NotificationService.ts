import { toast } from "sonner";
import notificationSound from "@/assets/sounds/notification.mp3";

type NotificationType = "success" | "error" | "info" | "warning";

interface NotificationOptions {
    title: string;
    message?: string;
    type?: NotificationType;
    action?: {
        label: string;
        onClick: () => void;
    };
}

class NotificationService {
    private static instance: NotificationService;
    private sound: HTMLAudioElement;

    private constructor() {
        this.sound = new Audio(notificationSound);
        this.requestPermission();
    }

    public static getInstance(): NotificationService {
        if (!NotificationService.instance) {
            NotificationService.instance = new NotificationService();
        }
        return NotificationService.instance;
    }

    /**
     * Request permission for browser notifications
     */
    public async requestPermission() {
        if ("Notification" in window && Notification.permission === "default") {
            await Notification.requestPermission();
        }
    }

    /**
     * Play notification sound (user interaction required first usually)
     */
    private playSound() {
        try {
            this.sound.currentTime = 0;
            this.sound.play().catch((e) => {
                // Ignored: Audio play failed usually due to lack of interaction
                console.debug("Notification sound blocked:", e);
            });
        } catch (e) {
            console.error("Error playing notification sound", e);
        }
    }

    private showBrowserNotification(
        title: string,
        message: string | undefined,
        onClick?: () => void
    ) {
        if ("Notification" in window && Notification.permission === "granted") {
            const notification = new Notification(title, {
                body: message,
                icon: "/favicon.ico", // Or app icon
                silent: true, // We play our own sound
            });

            if (onClick) {
                notification.onclick = () => {
                    window.focus();
                    onClick();
                    notification.close();
                };
            }
        }
    }

    /**
     * Show a comprehensive notification (Toast + Sound + OS Notification)
     */
    public notify({
        title,
        message,
        type = "info",
        action,
    }: NotificationOptions) {
        // 1. Play Sound
        this.playSound();

        // 2. Show Toast (In-App)
        const toastOptions = {
            description: message,
            action: action
                ? {
                    label: action.label,
                    onClick: action.onClick,
                }
                : undefined,
            // Styling hook for future/customization

        };

        switch (type) {
            case "success":
                toast.success(title, toastOptions);
                break;
            case "error":
                toast.error(title, toastOptions);
                break;
            case "warning":
                toast.warning(title, toastOptions);
                break;
            default:
                toast.info(title, toastOptions);
        }

        // 3. Show Browser Notification (Background)
        // Only if document is hidden or if user wants double alerts
        if (document.visibilityState === "hidden") {
            this.showBrowserNotification(title, message, action?.onClick);
        }
    }
}

export const notificationService = NotificationService.getInstance();
