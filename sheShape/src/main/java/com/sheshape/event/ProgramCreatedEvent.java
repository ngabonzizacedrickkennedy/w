package com.sheshape.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProgramCreatedEvent {
    private Long programId;
    private String programTitle;
    private Long trainerId;
}
