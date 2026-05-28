package com.devflow.repository;

import com.devflow.entity.Notification;
import com.devflow.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Data access layer for Notification entity.
 */
@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    /** All notifications for a user, newest first */
    List<Notification> findByUserOrderByCreatedAtDesc(User user);

    /** Unread notifications for a user (badge count) */
    List<Notification> findByUserAndIsReadFalseOrderByCreatedAtDesc(User user);

    /** Count of unread notifications */
    long countByUserAndIsReadFalse(User user);

    /** Mark all unread notifications for a user as read */
    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.isRead = true WHERE n.user = :user AND n.isRead = false")
    void markAllAsReadForUser(User user);
}
