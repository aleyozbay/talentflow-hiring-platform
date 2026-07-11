package com.smartict.hr.app.personnel.controller;


import com.smartict.hr.app.candidate.dto.CandidateResponseDTO;
import com.smartict.hr.app.personnel.dto.MenuItemCountResponseDTO;
import com.smartict.hr.app.personnel.dto.PersonnelRequestDTO;
import com.smartict.hr.app.personnel.dto.PersonnelResponseDTO;
import com.smartict.hr.app.personnel.dto.PersonnelUpdateDTO;
import com.smartict.hr.app.personnel.entity.Personnel;
import com.smartict.hr.app.personnel.service.PersonnelServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import com.smartict.hr.common.constant.enums.EnumRole;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import com.smartict.hr.app.personnel.dto.ResetPersonnelPasswordRequestDTO;
import com.smartict.hr.app.personnel.dto.ResetPersonnelPasswordResponseDTO;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/api/personnel")
public class PersonnelController extends BaseController<PersonnelRequestDTO,PersonnelResponseDTO> {
    private final PersonnelServiceImpl personnelService;

    public PersonnelController(PersonnelServiceImpl personnelService) {
        super(personnelService);
        this.personnelService = personnelService;
    }
    /* Create personnel fonksiyonunun base controllerdaki Create'ten bağımsız
    * olmasının sebebi bir personnel yaratırken aynı zamanda bir User da oluşturuyoruz.
    * Override edilmiş bir fonksiyon olarak yer alıyor.
    * */

    //Personel oluşturma metodu
    @PostMapping("/createPersonnel")
    public ResponseEntity<PersonnelResponseDTO> createPersonnel(@RequestBody PersonnelRequestDTO request) {
        PersonnelResponseDTO response = personnelService.create(request);
        return ResponseEntity.ok(response);
    }

    //Personel güncelleme metodu
    @PutMapping("/personnelUpdateProfile/{userId}")
    public Personnel updateProfile(@PathVariable Long userId, @RequestBody PersonnelUpdateDTO personnelUpdateDTO) {
        return personnelService.updateProfile(userId, personnelUpdateDTO);
    }


    //HR tarafından bir personelin şifresini sıfırlamak için kullanılır.
    @PutMapping("/reset-password/{personnelId}")
    public ResponseEntity<ResetPersonnelPasswordResponseDTO> resetPassword(
            @PathVariable Long personnelId,
            @RequestBody ResetPersonnelPasswordRequestDTO request) {

        ResetPersonnelPasswordResponseDTO response =
                personnelService.resetPassword(personnelId, request);

        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }


    @GetMapping("/readAllWithPagination")
    public ResponseEntity<org.springframework.data.domain.Page<PersonnelResponseDTO>> readWithPagination(
            @ModelAttribute com.smartict.hr.base.dto.PaginationRequestDTO paginationRequest,
            @ModelAttribute com.smartict.hr.app.personnel.dto.PersonnelFilterDTO filterDTO) {
        if (filterDTO == null) {
            filterDTO = new com.smartict.hr.app.personnel.dto.PersonnelFilterDTO();
        }
        return ResponseEntity.ok(personnelService.findAll(filterDTO, paginationRequest));
    }

    @PutMapping("/setRole/{personnelId}")
// @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> setRole(@PathVariable Long personnelId) {

        PersonnelResponseDTO response =
                personnelService.setRole(personnelId);

        return ResponseEntity.ok(response);
    }

    @PutMapping ("/removeAdminRole/{personnelId}")
    // @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> removeAdminRole(@PathVariable Long personnelId) {

        PersonnelResponseDTO response =
                personnelService.removeAdminRole(personnelId);

        return ResponseEntity.ok(response);
    }
}
