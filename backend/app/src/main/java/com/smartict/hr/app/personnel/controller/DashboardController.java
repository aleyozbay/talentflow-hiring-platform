package com.smartict.hr.app.personnel.controller;

import com.smartict.hr.app.personnel.service.DashboardServiceImpl;
import com.smartict.hr.app.personnel.dto.MenuItemCountResponseDTO;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/personnel") // frontend değişmesin diye aynı
public class DashboardController {

    private final DashboardServiceImpl dashboardService;

    public DashboardController(DashboardServiceImpl dashboardService) {
        this.dashboardService = dashboardService;
    }

    // ADMIN
    @GetMapping("/getMenuItemCounts")
    public MenuItemCountResponseDTO getAdminMenuItemCounts() {
        return dashboardService.getAdminMenuItemCounts();
    }

    // PERSONNEL
    @GetMapping("/getMenuItemCounts/{personnelId}")
    public MenuItemCountResponseDTO getPersonnelMenuItemCounts(
            @PathVariable Long personnelId) {
        return dashboardService.getPersonnelMenuItemCounts(personnelId);
    }
}

