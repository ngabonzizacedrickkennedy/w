package com.sheshape.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

@Entity
@Table(name = "gym_programs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GymProgram {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "difficulty_level", nullable = false)
    private DifficultyLevel difficultyLevel;

    @Column(name = "duration_days", nullable = false)
    private Integer durationDays;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    // NEW FIELDS FOR CATEGORIES AND TAGS
    @Enumerated(EnumType.STRING)
    @Column(name = "category")
    private ProgramCategory category;

    @Column(name = "tags", length = 500)
    private String tagsRaw;

    @Column(name = "target_goals", length = 500)
    private String targetGoalsRaw;

    @Column(name = "equipment_needed", length = 300)
    private String equipmentNeededRaw;

    @Column(name = "body_focus", length = 300)
    private String bodyFocusRaw;

    // ✅ NEW: Featured image URL (stored in S3)
    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "trainer_id", nullable = false)
    private User trainer;

    @OneToMany(mappedBy = "program", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<GymSession> sessions = new ArrayList<>();

    @OneToMany(mappedBy = "program", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<UserGymProgram> users = new HashSet<>();

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // ENUMS
    public enum DifficultyLevel {
        BEGINNER,
        INTERMEDIATE,
        ADVANCED
    }

    public enum ProgramCategory {
        STRENGTH("Strength Training"),
        CARDIO("Cardio & Endurance"),
        YOGA("Yoga & Flexibility"),
        PILATES("Pilates"),
        HIIT("High Intensity Interval Training"),
        WEIGHT_LOSS("Weight Loss"),
        MUSCLE_BUILDING("Muscle Building"),
        REHABILITATION("Rehabilitation & Recovery"),
        FUNCTIONAL("Functional Fitness"),
        DANCE("Dance Fitness"),
        OUTDOOR("Outdoor Activities"),
        GENERAL_FITNESS("General Fitness");

        private final String displayName;

        ProgramCategory(String displayName) {
            this.displayName = displayName;
        }

        public String getDisplayName() {
            return displayName;
        }
    }

    // HELPER METHODS FOR TAGS
    @Transient
    public List<String> getTags() {
        if (tagsRaw == null || tagsRaw.trim().isEmpty()) {
            return List.of();
        }
        return Arrays.asList(tagsRaw.split(","))
                .stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());
    }

    public void setTags(List<String> tags) {
        if (tags == null || tags.isEmpty()) {
            this.tagsRaw = null;
        } else {
            this.tagsRaw = String.join(",", tags);
        }
    }

    // HELPER METHODS FOR TARGET GOALS
    @Transient
    public List<String> getTargetGoals() {
        if (targetGoalsRaw == null || targetGoalsRaw.trim().isEmpty()) {
            return List.of();
        }
        return Arrays.asList(targetGoalsRaw.split(","))
                .stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());
    }

    public void setTargetGoals(List<String> goals) {
        if (goals == null || goals.isEmpty()) {
            this.targetGoalsRaw = null;
        } else {
            this.targetGoalsRaw = String.join(",", goals);
        }
    }

    // HELPER METHODS FOR EQUIPMENT NEEDED
    @Transient
    public List<String> getEquipmentNeeded() {
        if (equipmentNeededRaw == null || equipmentNeededRaw.trim().isEmpty()) {
            return List.of();
        }
        return Arrays.asList(equipmentNeededRaw.split(","))
                .stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());
    }

    public void setEquipmentNeeded(List<String> equipment) {
        if (equipment == null || equipment.isEmpty()) {
            this.equipmentNeededRaw = null;
        } else {
            this.equipmentNeededRaw = String.join(",", equipment);
        }
    }

    // HELPER METHODS FOR BODY FOCUS
    @Transient
    public List<String> getBodyFocus() {
        if (bodyFocusRaw == null || bodyFocusRaw.trim().isEmpty()) {
            return List.of();
        }
        return Arrays.asList(bodyFocusRaw.split(","))
                .stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());
    }

    public void setBodyFocus(List<String> bodyFocus) {
        if (bodyFocus == null || bodyFocus.isEmpty()) {
            this.bodyFocusRaw = null;
        } else {
            this.bodyFocusRaw = String.join(",", bodyFocus);
        }
    }

    // Helper method to add session
    public void addSession(GymSession session) {
        sessions.add(session);
        session.setProgram(this);
    }

    // Helper method to remove session
    public void removeSession(GymSession session) {
        sessions.remove(session);
        session.setProgram(null);
    }

    // Helper method to check if program matches fitness goals
    public boolean matchesFitnessGoal(String fitnessGoal) {
        return getTargetGoals().contains(fitnessGoal) ||
                (category != null && category.name().equalsIgnoreCase(fitnessGoal));
    }

    // Helper method to check if program matches activity type
    public boolean matchesActivityType(String activityType) {
        return getTags().stream().anyMatch(tag -> tag.equalsIgnoreCase(activityType)) ||
                (category != null && category.name().equalsIgnoreCase(activityType));
    }
}