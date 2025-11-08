
package com.sheshape.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SessionAddedEvent {
    private Long sessionId;
    private String sessionTitle;
    private Long programId;
    private String programTitle;
}
