package com.aibusinessassistant.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class StudyPlanRequest {

    @NotBlank(message = "Goal is required")
    private String goal;

    @Min(value = 1, message = "Days must be at least 1")
    @Max(value = 365, message = "Days must be at most 365")
    private int days;

    @Min(value = 1, message = "Hours per day must be at least 1")
    @Max(value = 16, message = "Hours per day must be at most 16")
    private int hoursPerDay;

    public String getGoal() {
        return goal;
    }

    public void setGoal(String goal) {
        this.goal = goal;
    }

    public int getDays() {
        return days;
    }

    public void setDays(int days) {
        this.days = days;
    }

    public int getHoursPerDay() {
        return hoursPerDay;
    }

    public void setHoursPerDay(int hoursPerDay) {
        this.hoursPerDay = hoursPerDay;
    }
}
