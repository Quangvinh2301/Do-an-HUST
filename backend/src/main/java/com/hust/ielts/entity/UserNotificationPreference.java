package com.hust.ielts.entity;

import com.hust.ielts.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "user_notification_preferences")
@SQLDelete(sql = "UPDATE user_notification_preferences SET is_deleted = true, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class UserNotificationPreference extends BaseEntity {

    @NotNull
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotNull
    @Column(name = "email_enabled", nullable = false)
    private Boolean emailEnabled = true;

    @NotNull
    @Column(name = "email_on_graded", nullable = false)
    private Boolean emailOnGraded = true;

    @NotNull
    @Column(name = "email_on_announcement", nullable = false)
    private Boolean emailOnAnnouncement = true;

    @NotNull
    @Column(name = "email_on_deadline", nullable = false)
    private Boolean emailOnDeadline = true;

    @NotNull
    @Column(name = "email_on_enrollment", nullable = false)
    private Boolean emailOnEnrollment = true;
}
