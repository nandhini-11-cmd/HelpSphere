/* eslint-disable react-refresh/only-export-components */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import notificationService from "../services/notificationService";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const { error } = useToast();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const refreshNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      setLoading(true);

      const [notificationsResponse, unreadResponse] =
        await Promise.all([
          notificationService.getNotifications(),
          notificationService.getUnreadCount(),
        ]);

      setNotifications(notificationsResponse?.data || []);
      setUnreadCount(unreadResponse?.data?.count || 0);
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, [user, error]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshNotifications();
  }, [refreshNotifications]);

  const markNotificationAsRead = useCallback(
    async (notificationId) => {
      const target = notifications.find(
        (notification) => notification._id === notificationId
      );

      if (!target || target.isRead) return;

      try {
        await notificationService.markNotificationAsRead(
          notificationId
        );

        setNotifications((previous) =>
          previous.map((notification) =>
            notification._id === notificationId
              ? { ...notification, isRead: true }
              : notification
          )
        );
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch (err) {
        error(
          err.response?.data?.message ||
            "Unable to mark notification as read."
        );
      }
    },
    [notifications, error]
  );

  const markAllNotificationsAsRead = useCallback(async () => {
    try {
      await notificationService.markAllNotificationsAsRead();
      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );
      setUnreadCount(0);
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to mark notifications as read."
      );
    }
  }, [error]);

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      loading,
      refreshNotifications,
      markNotificationAsRead,
      markAllNotificationsAsRead,
    }),
    [
      notifications,
      unreadCount,
      loading,
      refreshNotifications,
      markNotificationAsRead,
      markAllNotificationsAsRead,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider."
    );
  }

  return context;
}