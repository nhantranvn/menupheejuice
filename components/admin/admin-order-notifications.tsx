"use client";

import { Bell, BellRing, Printer, RefreshCw, Send, Smartphone, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { getFirebaseClientApp, getFirebaseVapidKey, isFirebaseWebPushConfigured } from "@/lib/firebase-client";
import { AUTO_PRINT_PREFERENCE_KEY, LAST_AUTO_PRINTED_ORDER_KEY } from "@/lib/order-print";
import { printOrderById } from "@/lib/order-print-client";

type OrderSnapshot = {
  id: string;
  orderCode: number;
  customerName: string;
  totalAmount: number;
  createdAt: string;
};

type Props = {
  initialLatestOrder: OrderSnapshot | null;
  initialNewOrderCount: number;
  isZaloConfigured?: boolean;
};

type LatestOrderResponse = {
  latestOrder: OrderSnapshot | null;
  newOrders: OrderSnapshot[];
  newOrderCount: number;
};

type BrowserNotificationState = NotificationPermission | "unsupported" | "unknown";
type PushState = "unknown" | "unsupported" | "unconfigured" | "disabled" | "registering" | "enabled" | "error";
type AudioContextRef = {
  current: AudioContext | null;
};
type ServiceWorkerRegistrationRef = {
  current: ServiceWorkerRegistration | null;
};
type WindowWithWebkitAudioContext = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };
type FcmOrderData = {
  orderId?: string;
  orderCode?: string;
  customerName?: string;
  totalAmount?: string;
  createdAt?: string;
};

const SOUND_PREFERENCE_KEY = "admin-order-sound-enabled";
const FCM_TOKEN_STORAGE_KEY = "admin-fcm-token";

function canUseBrowserNotifications() {
  return typeof window !== "undefined" && "Notification" in window;
}

function canUseServiceWorkerNotifications() {
  return typeof navigator !== "undefined" && "serviceWorker" in navigator;
}

function canUseVibration() {
  return typeof navigator !== "undefined" && "vibrate" in navigator;
}

function getAudioContextConstructor() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.AudioContext ?? (window as WindowWithWebkitAudioContext).webkitAudioContext ?? null;
}

async function ensureAudioContext(audioContextRef: AudioContextRef) {
  if (audioContextRef.current) {
    return audioContextRef.current;
  }

  const AudioContextConstructor = getAudioContextConstructor();

  if (!AudioContextConstructor) {
    return null;
  }

  const audioContext = new AudioContextConstructor();
  audioContextRef.current = audioContext;
  return audioContext;
}

async function playNotificationSound(audioContextRef: AudioContextRef) {
  const audioContext = await ensureAudioContext(audioContextRef);

  if (!audioContext) {
    return false;
  }

  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }

  const startAt = audioContext.currentTime + 0.02;
  const tones = [
    { frequency: 880, duration: 0.12, delay: 0, volume: 0.22 },
    { frequency: 1320, duration: 0.18, delay: 0.16, volume: 0.18 },
  ];

  tones.forEach(({ frequency, duration, delay, volume }) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const toneStartAt = startAt + delay;
    const toneEndAt = toneStartAt + duration;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, toneStartAt);

    gainNode.gain.setValueAtTime(0.0001, toneStartAt);
    gainNode.gain.exponentialRampToValueAtTime(volume, toneStartAt + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, toneEndAt);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.start(toneStartAt);
    oscillator.stop(toneEndAt);
  });

  return true;
}

async function showOrderNotification(order: OrderSnapshot, serviceWorkerRegistrationRef: ServiceWorkerRegistrationRef) {
  if (!canUseBrowserNotifications() || Notification.permission !== "granted") {
    return;
  }

  const title = `Đơn mới #${order.orderCode}`;
  const body = `${order.customerName} vừa đặt ${formatCurrency(order.totalAmount)} lúc ${formatDateTime(order.createdAt)}.`;
  const options = {
    body,
    tag: `order-${order.id}`,
    icon: "/favicon.ico",
    badge: "/favicon.ico",
    data: {
      url: "/admin/orders",
    },
    requireInteraction: true,
    renotify: true,
  };

  if (serviceWorkerRegistrationRef.current) {
    await serviceWorkerRegistrationRef.current.showNotification(title, options);
    return;
  }

  const notification = new Notification(title, options);
  notification.onclick = () => {
    window.focus();
  };
}

function getStoredFcmToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(FCM_TOKEN_STORAGE_KEY);
}

function getStoredAutoPrintPreference() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.localStorage.getItem(AUTO_PRINT_PREFERENCE_KEY) === "true";
}

function getLastAutoPrintedOrderId() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(LAST_AUTO_PRINTED_ORDER_KEY);
}

function parseOrderFromPushData(data: FcmOrderData | undefined): OrderSnapshot | null {
  if (!data?.orderId || !data.orderCode || !data.customerName || !data.totalAmount || !data.createdAt) {
    return null;
  }

  const orderCode = Number(data.orderCode);
  const totalAmount = Number(data.totalAmount);

  if (!Number.isFinite(orderCode) || !Number.isFinite(totalAmount)) {
    return null;
  }

  return {
    id: data.orderId,
    orderCode,
    customerName: data.customerName,
    totalAmount,
    createdAt: data.createdAt,
  };
}

export function AdminOrderNotifications({
  initialLatestOrder,
  initialNewOrderCount,
  isZaloConfigured = false,
}: Props) {
  const router = useRouter();
  const [latestOrder, setLatestOrder] = useState<OrderSnapshot | null>(initialLatestOrder);
  const [newOrderCount, setNewOrderCount] = useState(initialNewOrderCount);
  const [announcement, setAnnouncement] = useState<string | null>(null);
  const [permission, setPermission] = useState<BrowserNotificationState>("unknown");
  const [pushState, setPushState] = useState<PushState>("unknown");
  const [pushError, setPushError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [autoPrintEnabled, setAutoPrintEnabled] = useState(false);
  const [printMessage, setPrintMessage] = useState<string | null>(null);
  const [isTestingZalo, setIsTestingZalo] = useState(false);
  const [zaloFeedback, setZaloFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [isSoundSupported, setIsSoundSupported] = useState(false);
  const [isRefreshing, startTransition] = useTransition();
  const latestOrderIdRef = useRef<string | null>(initialLatestOrder?.id ?? null);
  const latestOrderCodeRef = useRef(initialLatestOrder?.orderCode ?? 0);
  const baseTitleRef = useRef("Phee Juice Trần Cung");
  const audioContextRef = useRef<AudioContext | null>(null);
  const serviceWorkerRegistrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const soundEnabledRef = useRef(false);
  const autoPrintEnabledRef = useRef(false);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    autoPrintEnabledRef.current = autoPrintEnabled;
  }, [autoPrintEnabled]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      baseTitleRef.current = document.title;
    }

    if (typeof window !== "undefined") {
      const savedSoundEnabled = window.localStorage.getItem(SOUND_PREFERENCE_KEY) === "true";
      const savedAutoPrintEnabled = getStoredAutoPrintPreference();
      setSoundEnabled(savedSoundEnabled);
      setAutoPrintEnabled(savedAutoPrintEnabled);
      soundEnabledRef.current = savedSoundEnabled;
      autoPrintEnabledRef.current = savedAutoPrintEnabled;
    }

    setIsSoundSupported(Boolean(getAudioContextConstructor()));

    if (!canUseBrowserNotifications()) {
      setPermission("unsupported");
      setPushState("unsupported");
      return;
    }

    setPermission(Notification.permission);
  }, []);

  const triggerAutoPrint = async (order: OrderSnapshot) => {
    if (!autoPrintEnabledRef.current || typeof window === "undefined") {
      return;
    }

    if (getLastAutoPrintedOrderId() === order.id) {
      return;
    }

    try {
      window.localStorage.setItem(LAST_AUTO_PRINTED_ORDER_KEY, order.id);
      const printableOrder = await printOrderById(order.id);
      setPrintMessage(`Đã mở hộp thoại in cho đơn #${printableOrder.orderCode}.`);
    } catch (error) {
      window.localStorage.removeItem(LAST_AUTO_PRINTED_ORDER_KEY);
      setPrintMessage(error instanceof Error ? error.message : "Không thể tự động in đơn mới.");
    }
  };

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    document.title = newOrderCount > 0 ? `(${newOrderCount}) Đơn mới | ${baseTitleRef.current}` : baseTitleRef.current;

    return () => {
      document.title = baseTitleRef.current;
    };
  }, [newOrderCount]);

  useEffect(() => {
    let isMounted = true;
    let unsubscribeOnMessage: (() => void) | undefined;

    const initializePush = async () => {
      if (!isFirebaseWebPushConfigured()) {
        if (isMounted) {
          setPushState("unconfigured");
        }
        return;
      }

      if (!canUseBrowserNotifications() || !canUseServiceWorkerNotifications()) {
        if (isMounted) {
          setPushState("unsupported");
        }
        return;
      }

      try {
        const [{ isSupported, getMessaging, onMessage }] = await Promise.all([import("firebase/messaging")]);
        const supported = await isSupported();

        if (!supported) {
          if (isMounted) {
            setPushState("unsupported");
          }
          return;
        }

        const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
        const readyRegistration = await navigator.serviceWorker.ready;
        serviceWorkerRegistrationRef.current = readyRegistration ?? registration;

        const messaging = getMessaging(getFirebaseClientApp());
        unsubscribeOnMessage = onMessage(messaging, (payload) => {
          const realtimeOrder = parseOrderFromPushData(payload.data as FcmOrderData | undefined);

          if (!realtimeOrder || realtimeOrder.id === latestOrderIdRef.current) {
            return;
          }

          latestOrderIdRef.current = realtimeOrder.id;
          latestOrderCodeRef.current = realtimeOrder.orderCode;
          setLatestOrder(realtimeOrder);
          setNewOrderCount((currentCount) => currentCount + 1);
          setAnnouncement(`Có đơn mới #${realtimeOrder.orderCode} từ ${realtimeOrder.customerName}. Danh sách đơn đã được cập nhật.`);

          if (soundEnabledRef.current) {
            void playNotificationSound(audioContextRef).catch(() => false);
          }

          if (canUseVibration()) {
            navigator.vibrate([220, 120, 220]);
          }

          void showOrderNotification(realtimeOrder, serviceWorkerRegistrationRef).catch(() => false);
          void triggerAutoPrint(realtimeOrder);

          startTransition(() => {
            router.refresh();
          });
        });

        if (isMounted) {
          setPushState(Notification.permission === "granted" ? "registering" : "disabled");
        }

        if (Notification.permission === "granted") {
          void syncPushToken(false);
        }
      } catch (error) {
        console.warn("Notice: Firebase push messaging not initialized on this client", error);

        if (isMounted) {
          setPushState("error");
          setPushError("Không thể khởi tạo push trên thiết bị này.");
        }
      }
    };

    void initializePush();

    return () => {
      isMounted = false;
      unsubscribeOnMessage?.();
    };
  }, [router]);

  useEffect(() => {
    let active = true;
    let isPolling = false;

    const pollLatestOrder = async () => {
      if (!active || isPolling) {
        return;
      }

      isPolling = true;

      try {
        const afterOrderCode = latestOrderCodeRef.current;
        const response = await fetch(`/api/admin/orders/stream?afterOrderCode=${afterOrderCode}`, {
          cache: "no-store",
        });

        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as LatestOrderResponse;

        if (!active) {
          return;
        }

        setLatestOrder(data.latestOrder);
        setNewOrderCount(data.newOrderCount);

        const latestIncomingOrder = data.newOrders[data.newOrders.length - 1];

        if (latestIncomingOrder) {
          latestOrderIdRef.current = latestIncomingOrder.id;
          latestOrderCodeRef.current = latestIncomingOrder.orderCode;
          setAnnouncement(`Có đơn mới #${latestIncomingOrder.orderCode} từ ${latestIncomingOrder.customerName}. Danh sách đơn đã được cập nhật.`);

          if (soundEnabledRef.current) {
            void playNotificationSound(audioContextRef).catch(() => false);
          }

          if (canUseVibration()) {
            navigator.vibrate([220, 120, 220]);
          }

          void showOrderNotification(latestIncomingOrder, serviceWorkerRegistrationRef).catch(() => false);

          void (async () => {
            for (const order of data.newOrders) {
              await triggerAutoPrint(order);
            }
          })();

          startTransition(() => {
            router.refresh();
          });
        }

        if (data.latestOrder) {
          latestOrderCodeRef.current = data.latestOrder.orderCode;
        }

        if (!data.latestOrder) {
          latestOrderIdRef.current = null;
          latestOrderCodeRef.current = 0;
        }
      } finally {
        isPolling = false;
      }
    };

    void pollLatestOrder();
    const intervalId = window.setInterval(pollLatestOrder, 15000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [router]);

  const syncPushToken = async (requestPermission: boolean) => {
    if (!isFirebaseWebPushConfigured()) {
      setPushState("unconfigured");
      setPushError("Thiếu biến môi trường Firebase Web Push.");
      return false;
    }

    if (!canUseBrowserNotifications() || !canUseServiceWorkerNotifications()) {
      setPushState("unsupported");
      return false;
    }

    setPushState("registering");
    setPushError(null);

    try {
      const [{ getMessaging, getToken, isSupported }] = await Promise.all([import("firebase/messaging")]);
      const supported = await isSupported();

      if (!supported) {
        setPushState("unsupported");
        return false;
      }

      let nextPermission = Notification.permission;

      if (requestPermission && nextPermission !== "granted") {
        nextPermission = await Notification.requestPermission();
        setPermission(nextPermission);
      }

      if (nextPermission !== "granted") {
        setPushState("disabled");
        return false;
      }

      const registration =
        serviceWorkerRegistrationRef.current ??
        (await navigator.serviceWorker.register("/firebase-messaging-sw.js"));
      const readyRegistration = await navigator.serviceWorker.ready;
      serviceWorkerRegistrationRef.current = readyRegistration ?? registration;

      const vapidKey = getFirebaseVapidKey();

      if (!vapidKey) {
        setPushState("unconfigured");
        setPushError("Thiếu VAPID key cho Firebase Web Push.");
        return false;
      }

      const messaging = getMessaging(getFirebaseClientApp());
      const token = await getToken(messaging, {
        vapidKey,
        serviceWorkerRegistration: serviceWorkerRegistrationRef.current,
      });

      if (!token) {
        setPushState("error");
        setPushError("Không lấy được FCM token trên trình duyệt này.");
        return false;
      }

      const previousToken = getStoredFcmToken();

      if (previousToken && previousToken !== token) {
        await fetch("/api/admin/push-subscriptions", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token: previousToken }),
        }).catch(() => undefined);
      }

      const response = await fetch("/api/admin/push-subscriptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });

      if (!response.ok) {
        if (response.status === 503) {
          setPushState("unconfigured");
          setPushError("Server chưa được cấu hình Firebase Admin.");
        } else {
          setPushState("error");
          setPushError("Đăng ký token push thất bại.");
        }

        return false;
      }

      window.localStorage.setItem(FCM_TOKEN_STORAGE_KEY, token);
      setPushState("enabled");
      setPermission("granted");

      if (requestPermission) {
        await playNotificationSound(audioContextRef).catch(() => false);
      }

      return true;
    } catch (error) {
      console.warn("Notice: FCM push token registration issue", error);
      setPushState("error");
      setPushError("Không đăng ký được push notification.");
      return false;
    }
  };

  const requestNotificationPermission = async () => {
    if (!canUseBrowserNotifications()) {
      setPermission("unsupported");
      return;
    }

    const result = await Notification.requestPermission();
    setPermission(result);
  };

  const toggleSoundAlerts = async () => {
    if (!isSoundSupported || typeof window === "undefined") {
      return;
    }

    if (soundEnabled) {
      window.localStorage.setItem(SOUND_PREFERENCE_KEY, "false");
      setSoundEnabled(false);
      return;
    }

    const soundReady = await playNotificationSound(audioContextRef).catch(() => false);
    window.localStorage.setItem(SOUND_PREFERENCE_KEY, soundReady ? "true" : "false");
    setSoundEnabled(soundReady);
  };

  const toggleAutoPrint = () => {
    if (typeof window === "undefined") {
      return;
    }

    const nextValue = !autoPrintEnabled;
    window.localStorage.setItem(AUTO_PRINT_PREFERENCE_KEY, String(nextValue));
    setAutoPrintEnabled(nextValue);
    setPrintMessage(nextValue ? "Tự động in đã bật. Đơn mới sẽ mở hộp thoại in ngay khi nhận được." : "Tự động in đã tắt.");
  };

  const sendZaloTestMessage = async () => {
    setIsTestingZalo(true);
    setZaloFeedback(null);

    try {
      const response = await fetch("/api/admin/zalo-test", {
        method: "POST",
      });
      const data = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;

      if (!response.ok || !data?.ok) {
        setZaloFeedback({
          tone: "error",
          text: data?.error || "Không thể gửi tin nhắn thử tới nhóm Zalo.",
        });
        return;
      }

      setZaloFeedback({
        tone: "success",
        text: "Đã gửi tin nhắn thử vào nhóm Zalo thành công. Hãy kiểm tra nhóm chat của quán.",
      });
    } catch {
      setZaloFeedback({
        tone: "error",
        text: "Lỗi kết nối khi gửi tin nhắn thử tới nhóm Zalo.",
      });
    } finally {
      setIsTestingZalo(false);
    }
  };

  const pushStatusText =
    pushState === "enabled"
      ? "Push điện thoại đã sẵn sàng"
      : pushState === "registering"
        ? "Đang đăng ký push..."
        : pushState === "disabled"
          ? "Push chưa được cấp quyền"
          : pushState === "unconfigured"
            ? "Firebase Push chưa cấu hình xong"
            : pushState === "unsupported"
              ? "Thiết bị trình duyệt này không hỗ trợ FCM"
              : pushState === "error"
                ? "Có lỗi khi đăng ký push"
                : "Đang kiểm tra push";

  return (
    <section className="surface p-5 sm:p-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="max-w-3xl">
          <p className="text-sm uppercase tracking-[0.2em] text-orange-600 font-bold">Thông báo đơn mới</p>
          <h2 className="mt-2 text-2xl font-bold">Theo dõi đơn hàng theo thời gian gần thực</h2>
          <p className="mt-2 text-sm leading-6 opacity-80">
            Trang này vừa polling đơn mới, vừa có thể đăng ký Firebase Cloud Messaging để gửi push nền cho thiết bị admin. Khi push hoạt động, thông báo sẽ đến nhanh hơn và không phụ thuộc việc tab đang mở.
          </p>
        </div>

        <div className="surface-stat-box rounded-2xl px-5 py-3 text-sm">
          <p className="text-xs opacity-75 font-medium uppercase tracking-wider">Đơn mới chờ xử lý</p>
          <p className="mt-0.5 text-2xl font-black text-orange-500">{newOrderCount}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          className="button-secondary gap-2"
          onClick={() =>
            startTransition(() => {
              router.refresh();
            })
          }
          disabled={isRefreshing}
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
          {isRefreshing ? "Đang làm mới..." : "Làm mới ngay"}
        </button>

        {permission === "default" ? (
          <button type="button" className="button-secondary gap-2" onClick={requestNotificationPermission}>
            <Bell className="h-4 w-4" />
            Cấp quyền thông báo
          </button>
        ) : null}

        <button
          type="button"
          className={pushState === "enabled" ? "button-primary gap-2" : "button-secondary gap-2"}
          onClick={() => {
            void syncPushToken(true);
          }}
          disabled={pushState === "registering" || pushState === "unsupported"}
        >
          {pushState === "enabled" ? <BellRing className="h-4 w-4" /> : <Smartphone className="h-4 w-4" />}
          {pushState === "enabled" ? "Push đã bật" : pushState === "registering" ? "Đang bật push..." : "Bật push điện thoại"}
        </button>

        <button
          type="button"
          className={soundEnabled ? "button-primary gap-2" : "button-secondary gap-2"}
          onClick={() => {
            void toggleSoundAlerts();
          }}
          disabled={!isSoundSupported}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          {isSoundSupported ? (soundEnabled ? "Âm thanh đã bật" : "Bật âm thanh cảnh báo") : "Thiết bị không hỗ trợ âm thanh"}
        </button>

        <button
          type="button"
          className={autoPrintEnabled ? "button-primary gap-2" : "button-secondary gap-2"}
          onClick={toggleAutoPrint}
        >
          <Printer className="h-4 w-4" />
          {autoPrintEnabled ? "Tự động in đã bật" : "Bật tự động in"}
        </button>

        <button
          type="button"
          className="button-secondary gap-2"
          onClick={() => {
            void sendZaloTestMessage();
          }}
          disabled={isTestingZalo || !isZaloConfigured}
        >
          <Send className="h-4 w-4" />
          {isTestingZalo ? "Đang gửi Zalo..." : "Gửi thử nhóm Zalo"}
        </button>
      </div>

      <div className="surface-stat-box mt-4 rounded-3xl px-5 py-4 text-sm space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {pushState === "enabled" ? <BellRing className="h-4 w-4 text-emerald-500" /> : <Bell className="h-4 w-4 text-amber-500" />}
          <span className="font-semibold">{pushStatusText}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Send className={`h-4 w-4 ${isZaloConfigured ? "text-emerald-500" : "text-amber-500"}`} />
          <span className="font-semibold">
            {isZaloConfigured
              ? "Thông báo nhóm Zalo đã sẵn sàng"
              : "Thông báo nhóm Zalo chưa cấu hình (cần ZALO_BOT_TOKEN và ZALO_GROUP_CHAT_ID trong .env)"}
          </span>
        </div>
        {pushError ? <p className="mt-2 text-rose-500">{pushError}</p> : null}
      </div>

      {zaloFeedback ? (
        <div
          className={`surface-stat-box mt-4 rounded-3xl px-5 py-4 text-sm font-medium ${
            zaloFeedback.tone === "success" ? "border-emerald-500/40 text-emerald-400" : "border-rose-500/40 text-rose-400"
          }`}
        >
          {zaloFeedback.text}
        </div>
      ) : null}

      {announcement ? (
        <div className="surface-stat-box mt-4 rounded-3xl border-emerald-500/40 px-5 py-4 text-sm text-emerald-400 font-medium">
          {announcement}
        </div>
      ) : null}

      {printMessage ? (
        <div className="surface-stat-box mt-4 rounded-3xl border-amber-500/40 px-5 py-4 text-sm text-amber-400 font-medium">
          {printMessage}
        </div>
      ) : null}

      <p className="mt-4 text-xs opacity-70">
        Push FCM sẽ cần thêm bộ khóa Firebase trong env. Tự động in sẽ mở hộp thoại in của trình duyệt cho mỗi đơn mới, phù hợp khi máy admin đang mở sẵn trang quản lý đơn.
      </p>

      {latestOrder ? (
        <div className="surface-stat-box mt-4 rounded-3xl px-5 py-4 text-sm">
          <span className="font-bold text-amber-500">Đơn gần nhất:</span> #{latestOrder.orderCode} - {latestOrder.customerName} - <span className="font-black text-amber-500">{formatCurrency(latestOrder.totalAmount)}</span> - {formatDateTime(latestOrder.createdAt)}
        </div>
      ) : null}
    </section>
  );
}
