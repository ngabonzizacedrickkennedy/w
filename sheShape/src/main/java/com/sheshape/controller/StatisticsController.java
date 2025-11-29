package com.sheshape.controller;

import com.sheshape.dto.GymProgramDto;
import com.sheshape.dto.NutritionPlanDto;
import com.sheshape.dto.UserNutritionPlanDto;
import com.sheshape.service.UserService;
import com.sheshape.service.GymProgramService;
import com.sheshape.service.NutritionPlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/statistics")
@RequiredArgsConstructor
public class StatisticsController {

    private final UserService userService;
    private final GymProgramService gymProgramService;
    private final NutritionPlanService nutritionPlanService;

    @GetMapping("/home")
    public ResponseEntity<Map<String, Object>> getHomeStatistics() {
        try {
            Map<String, Object> stats = new HashMap<>();
            
            // Get total clients
            long totalClients = userService.getClientCount();
            
            // Get all gym programs
            List<GymProgramDto> allPrograms = gymProgramService.getAllGymPrograms();
            long totalPrograms = allPrograms.size();
            
            // Get all nutrition plans
            List<NutritionPlanDto> allPlans = nutritionPlanService.getAllNutritionPlans();
            long totalNutritionPlans = allPlans.size();
            
            // Calculate total enrolled in programs
            long totalEnrolledPrograms = allPrograms.stream()
                    .mapToLong(p -> p.getEnrolledCount() != null ? p.getEnrolledCount() : 0L)
                    .sum();
            
            // Calculate total nutrition subscribers
            long totalNutritionSubscribers = 0;
            for (NutritionPlanDto plan : allPlans) {
                try {
                    List<UserNutritionPlanDto> planUsers = nutritionPlanService.getUsersForNutritionPlan(plan.getId());
                    long activeCount = planUsers.stream()
                            .filter(u -> "ACTIVE".equals(u.getStatus()))
                            .count();
                    totalNutritionSubscribers += activeCount;
                } catch (Exception e) {
                    // Continue if there's an error with one plan
                }
            }
            
            // Total transformed = enrolled programs + nutrition subscribers
            long totalTransformed = totalEnrolledPrograms + totalNutritionSubscribers;
            
            stats.put("totalClients", totalClients);
            stats.put("totalPrograms", totalPrograms);
            stats.put("totalNutritionPlans", totalNutritionPlans);
            stats.put("totalTransformed", totalTransformed);
            stats.put("averageRating", 4.9);
            
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            // Log the error
            System.err.println("Error in getHomeStatistics: " + e.getMessage());
            e.printStackTrace();
            
            // Return default values on error
            Map<String, Object> defaultStats = new HashMap<>();
            defaultStats.put("totalClients", 0L);
            defaultStats.put("totalPrograms", 0L);
            defaultStats.put("totalNutritionPlans", 0L);
            defaultStats.put("totalTransformed", 0L);
            defaultStats.put("averageRating", 4.9);
            
            return ResponseEntity.ok(defaultStats);
        }
    }

    @GetMapping("/nutrition")
    public ResponseEntity<Map<String, Object>> getNutritionStatistics() {
        try {
            Map<String, Object> stats = new HashMap<>();
            
            // Get all nutrition plans
            List<NutritionPlanDto> allPlans = nutritionPlanService.getAllNutritionPlans();
            long totalNutritionPlans = allPlans.size();
            
            // Calculate total nutrition subscribers
            long totalNutritionSubscribers = 0;
            for (NutritionPlanDto plan : allPlans) {
                try {
                    List<UserNutritionPlanDto> planUsers = nutritionPlanService.getUsersForNutritionPlan(plan.getId());
                    long activeCount = planUsers.stream()
                            .filter(u -> "ACTIVE".equals(u.getStatus()))
                            .count();
                    totalNutritionSubscribers += activeCount;
                } catch (Exception e) {
                    // Continue if there's an error with one plan
                }
            }
            
            stats.put("totalPlans", totalNutritionPlans);
            stats.put("totalTransformed", totalNutritionSubscribers);
            stats.put("averageRating", 4.8);
            
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            // Log the error
            System.err.println("Error in getNutritionStatistics: " + e.getMessage());
            e.printStackTrace();
            
            // Return default values on error
            Map<String, Object> defaultStats = new HashMap<>();
            defaultStats.put("totalPlans", 0L);
            defaultStats.put("totalTransformed", 0L);
            defaultStats.put("averageRating", 4.8);
            
            return ResponseEntity.ok(defaultStats);
        }
    }

    @GetMapping("/programs")
    public ResponseEntity<Map<String, Object>> getProgramStatistics() {
        try {
            Map<String, Object> stats = new HashMap<>();
            
            // Get all gym programs
            List<GymProgramDto> allPrograms = gymProgramService.getAllGymPrograms();
            long totalPrograms = allPrograms.size();
            
            // Calculate total enrolled
            long totalEnrolled = allPrograms.stream()
                    .mapToLong(p -> p.getEnrolledCount() != null ? p.getEnrolledCount() : 0L)
                    .sum();
            
            stats.put("totalPrograms", totalPrograms);
            stats.put("totalEnrolled", totalEnrolled);
            stats.put("averageRating", 4.9);
            stats.put("successRate", 95);
            
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            // Log the error
            System.err.println("Error in getProgramStatistics: " + e.getMessage());
            e.printStackTrace();
            
            // Return default values on error
            Map<String, Object> defaultStats = new HashMap<>();
            defaultStats.put("totalPrograms", 0L);
            defaultStats.put("totalEnrolled", 0L);
            defaultStats.put("averageRating", 4.9);
            defaultStats.put("successRate", 95);
            
            return ResponseEntity.ok(defaultStats);
        }
    }
}