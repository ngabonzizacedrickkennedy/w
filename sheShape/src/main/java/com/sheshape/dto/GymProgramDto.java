package com.sheshape.dto;

import com.sheshape.model.GymProgram;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class GymProgramDto {

    private Long id;

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    @NotNull(message = "Difficulty level is required")
    private String difficultyLevel;

    @NotNull(message = "Duration is required")
    @Min(value = 1, message = "Duration must be at least 1 day")
    private Integer durationDays;

    @NotNull(message = "Price is required")
    @Min(value = 0, message = "Price cannot be negative")
    private BigDecimal price;

    private Boolean isActive;

    private Long trainerId;

    private UserDto trainer;

    private List<GymSessionDto> sessions = new ArrayList<>();

    private String category;

    private List<String> tags;

    private List<String> targetGoals;

    private List<String> equipmentNeeded;

    private List<String> bodyFocus;

    private String imageUrl;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    // ADD THIS FIELD
    private Integer enrolledCount;

    // Constructor from GymProgram entity
    public GymProgramDto(GymProgram program) {
        this.id = program.getId();
        this.title = program.getTitle();
        this.description = program.getDescription();
        this.difficultyLevel = program.getDifficultyLevel().name();
        this.durationDays = program.getDurationDays();
        this.price = program.getPrice();
        this.isActive = program.getIsActive();
        this.trainerId = program.getTrainer().getId();
        this.createdAt = program.getCreatedAt();
        this.updatedAt = program.getUpdatedAt();

        // Set category
        if (program.getCategory() != null) {
            this.category = program.getCategory().name();
        }

        this.imageUrl = program.getImageUrl();

        // Set lists using helper methods
        this.tags = program.getTags();
        this.targetGoals = program.getTargetGoals();
        this.equipmentNeeded = program.getEquipmentNeeded();
        this.bodyFocus = program.getBodyFocus();

        if (program.getTrainer() != null) {
            this.trainer = new UserDto(program.getTrainer());
        }

        if (program.getSessions() != null && !program.getSessions().isEmpty()) {
            this.sessions = program.getSessions().stream()
                    .map(GymSessionDto::new)
                    .collect(Collectors.toList());
        }

        // Initialize enrolledCount to 0 - will be set by service layer
        this.enrolledCount = 0;
    }
}