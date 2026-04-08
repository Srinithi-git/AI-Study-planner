package com.aibusinessassistant.service;

import com.aibusinessassistant.dto.StudyPlanRequest;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class StudyPlannerService {

    public Map<String, Object> generatePlan(StudyPlanRequest request) {
        int totalHours = request.getDays() * request.getHoursPerDay();
        int foundationDays = Math.max(1, (int) Math.round(request.getDays() * 0.3));
        int practiceDays = Math.max(1, (int) Math.round(request.getDays() * 0.5));
        int revisionDays = Math.max(1, request.getDays() - foundationDays - practiceDays);

        List<String> weeklyFocus = new ArrayList<>();
        weeklyFocus.add("Foundation (" + foundationDays + " days): understand core concepts for " + request.getGoal());
        weeklyFocus.add("Practice (" + practiceDays + " days): build mini projects and solve exercises daily");
        weeklyFocus.add("Revision (" + revisionDays + " days): recap weak areas and do mock interview questions");

        List<String> dailyTemplate = List.of(
                "30 min: quick revision of previous topics",
                "60-90 min: learn one focused concept",
                "60 min: practice/apply with exercises or coding",
                "15 min: write key notes and next-day plan"
        );

        return Map.of(
                "goal", request.getGoal(),
                "days", request.getDays(),
                "hoursPerDay", request.getHoursPerDay(),
                "totalHours", totalHours,
                "weeklyFocus", weeklyFocus,
                "dailyTemplate", dailyTemplate
        );
    }

    public List<Map<String, Object>> getStudyPlannerIdeas() {
        return List.of(
                Map.of(
                        "title", "Interview Sprint (14 Days)",
                        "description", "For quick prep before interviews",
                        "steps", List.of("Day 1-4 fundamentals", "Day 5-10 practice problems", "Day 11-14 mock interviews")
                ),
                Map.of(
                        "title", "Skill Transition Plan (30 Days)",
                        "description", "Switch to a new stack like Java + React",
                        "steps", List.of("Week 1 basics", "Week 2 backend mini app", "Week 3 frontend mini app", "Week 4 full-stack integration")
                ),
                Map.of(
                        "title", "Deep Learning Track (60 Days)",
                        "description", "Build strong depth in one domain",
                        "steps", List.of("Concept deep dive", "Two capstone projects", "Portfolio + documentation")
                )
        );
    }
}
