package com.smartict.hr.app.evaluation.service;

import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.evaluation.dto.CandidateItemResultResponseDTO;
import com.smartict.hr.app.evaluation.dto.EvaluationItemResultRequest;
import com.smartict.hr.app.evaluation.dto.EvaluationItemResultResponse;
import com.smartict.hr.app.evaluation.entity.Evaluation;
import com.smartict.hr.app.evaluation.entity.EvaluationItem;
import com.smartict.hr.app.evaluation.entity.EvaluationItemResult;
import com.smartict.hr.app.evaluation.mapper.EvaluationItemResultMapper;
import com.smartict.hr.app.evaluation.repository.EvaluationItemResultRepository;
import com.smartict.hr.app.evaluationGroup.service.EvaluationItemListService;
import com.smartict.hr.app.personnel.service.PersonnelServiceImpl;
import com.smartict.hr.base.service.BaseServiceImpl;
import org.springframework.context.annotation.Lazy;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import com.smartict.hr.app.evaluation.dto.EvaluationItemResultFilterDTO;
import com.smartict.hr.base.dto.PaginationRequestDTO;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service("evaluationitemresult")
public class EvaluationItemResultServiceImpl
        extends BaseServiceImpl<EvaluationItemResult, EvaluationItemResultRequest, EvaluationItemResultResponse> {

    private final EvaluationServiceImpl evaluationService;
    private final PersonnelServiceImpl personnelService;
    private final CandidateServiceImpl candidateService;
    private final EvaluationItemResultRepository resultRepository;
    private final EvaluationItemResultMapper mapper;
    private final EvaluationItemServiceImpl evaluationItemServiceImpl;
    private final EvaluationItemListService evaluationItemListService;

    public EvaluationItemResultServiceImpl(@Lazy EvaluationServiceImpl evaluationService,
                                           PersonnelServiceImpl personnelService,
                                           EvaluationItemResultRepository resultRepository,
                                           EvaluationItemResultMapper mapper,
                                           CandidateServiceImpl candidateService,
                                           @Lazy EvaluationItemServiceImpl evaluationItemServiceImpl,
                                           @Lazy EvaluationItemListService evaluationItemListService) {
        super(resultRepository, mapper);
        this.evaluationService = evaluationService;
        this.personnelService = personnelService;
        this.resultRepository = resultRepository;
        this.mapper = mapper;
        this.candidateService = candidateService;
        this.evaluationItemServiceImpl = evaluationItemServiceImpl;
        this.evaluationItemListService = evaluationItemListService;
    }
    // Yeni EvaluationItemResult kaydı oluşturma
    @Override
    @Transactional
    public EvaluationItemResultResponse create(EvaluationItemResultRequest request) {
        List<Evaluation> evaluations = evaluationService.readAll();
        Evaluation evaluation = new Evaluation();
        for (Evaluation eval : evaluations) { // Enhanced for loop
            if (eval.getCandidateId() != null && eval.getCandidateId().equals(request.getCandidateId())) {
                evaluation = evaluationService.findById(eval.getId());
            }
        }

        EvaluationItem evaluationItem = evaluationItemServiceImpl.findById(request.getEvaluationItemId());

        var candidate = (request.getCandidateId() == null)
                ? null
                : candidateService.findById(request.getCandidateId());

        var personnel = (request.getPersonnelId() == null)
                ? null
                : personnelService.findById(request.getPersonnelId());

        EvaluationItemResult entity = mapper.toEntity(request);
        entity.setEvaluation(evaluation);
        entity.setEvaluationItem(evaluationItem);
        entity.setCandidate(candidate);
        entity.setPersonnel(personnel);
        entity.setMeetingId(request.getMeetingId());

        entity.setExpectedAnswer(request.getExpectedAnswer());

        EvaluationItemResult saved = resultRepository.save(entity);
        return mapper.toDto(saved);
    }

    // EvaluationId'ye göre sonuçları döndürür
    public List<EvaluationItemResult> findByEvaluationId(long evaluationId) {
        return resultRepository.findByEvaluationId(evaluationId);
    }

    // Personel ID'ye göre evaluation sonuçlarını döndürür
    public List<EvaluationItemResultResponse> findByPersonnelId(Long personnelId) {
        List<EvaluationItemResult> results = resultRepository.findByPersonnelId(personnelId);
        List<EvaluationItemResultResponse> responses = new ArrayList<>();

        for (EvaluationItemResult result : results) {
            EvaluationItemResultResponse response = mapper.toDto(result);

            if (result.getCandidate() != null) {
                response.setCandidateFirstName(result.getCandidate().getFirstName());
                response.setCandidateLastName(result.getCandidate().getLastName());
            }
 EvaluationItem item = result.getEvaluationItem();
            if (item!= null){
                response.setMaxScore(item.getMaxScore());
                String groupName = evaluationItemServiceImpl.getEvaluationGroupNameByItemId(item.getId());
                response.setEvaluationGroupName(groupName);
                response.setEvaluationTitle(item.getTitle());
            }
            responses.add(response);
        }

        return responses;
    }

    // Candidate ID'ye göre evaluation sonuçlarını döndürür
    public List<EvaluationItemResultResponse> findByCandidateId(Long candidateId) {
        return resultRepository.findByCandidateId(candidateId)
                .stream()
                .map(mapper::toDto)
                .toList(); // Use toList()
    }

    // Aday sayfasında görüntülenecek evaluation item sonuçlarını döndürür
    public List<CandidateItemResultResponseDTO> candidateEvaluationItems(Long candidateId, Long meetingId, Long userId) {
        candidateService.findById(candidateId);
        List<CandidateItemResultResponseDTO> responses = new ArrayList<>();
        List<EvaluationItemResult> filteredResults;
        if (meetingId != null) {
            filteredResults = resultRepository.findByCandidateIdAndMeetingId(candidateId, meetingId);
        } else {
            filteredResults = resultRepository.findByCandidateId(candidateId);
        }

        // userId kontrolü: Eğer userId null değilse ve personnelId ile eşleşmiyorsa, o kaydı ekleme
        for (EvaluationItemResult result : filteredResults) {
            if (userId != null) {
                if (result.getPersonnel() == null || !userId.equals(result.getPersonnel().getId())) {
                    continue;
                }
            }
            CandidateItemResultResponseDTO response = new CandidateItemResultResponseDTO();
            response.setId(result.getId());
            response.setEvaluationItemId(result.getEvaluationItem().getId());
            response.setCandidateId(result.getCandidate() != null ? result.getCandidate().getId() : null);
            response.setMeetingId(result.getMeetingId());
            response.setEvaluationTitle(result.getEvaluationItem().getTitle());
            response.setAnswer(result.getCandidateAnswer());
            String firstName = result.getCandidate() != null ? result.getCandidate().getFirstName() : "";
            String lastName = result.getCandidate() != null ? result.getCandidate().getLastName() : "";
            response.setCandidateName((firstName + " " + lastName).trim());
            response.setNote(result.getNote());
            response.setScore(result.getResult());
            response.setQuestion(result.getEvaluationQuestion());
            response.setMaxScore(result.getEvaluationItem().getMaxScore());
            String groupName = evaluationItemServiceImpl.getEvaluationGroupNameByItemId(result.getEvaluationItem().getId());
            response.setEvaluationGroup(groupName);
            response.setPersonnelId(result.getPersonnel() != null ? result.getPersonnel().getId() : null);
            responses.add(response);
        }
        return responses;
    }

    // Admin, Personel veya Teknik Sorumlu tarafından aday sonuçlarını görüntüleme
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_PERSONEL')")
    public List<EvaluationItemResultResponse> candidateResultByAdmin(Long candidateId) {
        List<EvaluationItemResult> results = resultRepository.findByCandidateId(candidateId);
        List<EvaluationItemResultResponse> resultResponses = new ArrayList<>();

        for (EvaluationItemResult result : results) {
            EvaluationItemResultResponse response = mapper.toDto(result);

            if (result.getCandidate() != null) {
                // Aday adı ve soyadı birleştir
                String first = result.getCandidate().getFirstName() != null ? result.getCandidate().getFirstName() : "";
                String last = result.getCandidate().getLastName() != null ? result.getCandidate().getLastName() : "";
                response.setCandidateFullName((first + " " + last).trim());
            }

            EvaluationItem item = result.getEvaluationItem();
            if (item != null) {
                response.setMaxScore(item.getMaxScore());
                String groupName = evaluationItemServiceImpl.getEvaluationGroupNameByItemId(item.getId());
                response.setEvaluationGroupName(groupName);
            }

            resultResponses.add(response);
        }

        return resultResponses;
    }


    public List<EvaluationItemResult> findByEvaluationItemId(Long itemId) {
        return resultRepository.findByEvaluationItemId(itemId);
    }

    public List<Long> getEvaluationItemResultIdsByCandidateId(Long candidateId) {
        candidateService.findById(candidateId);
        return resultRepository.findByCandidateId(candidateId)
                .stream()
                .map(EvaluationItemResult::getId)
                .collect(Collectors.toList());
    }


    public ResponseEntity<List<EvaluationItemResultResponse>> getByMeetingId(Long meetingId) {
        List<EvaluationItemResult> results = resultRepository.findByMeetingId(meetingId);
        List<EvaluationItemResultResponse> responses = new ArrayList<>();
        for (EvaluationItemResult result : results) {
            EvaluationItemResultResponse response = mapper.toDto(result);
            response.setEvaluationGroupName(evaluationItemServiceImpl.getEvaluationGroupNameByItemId(result.getEvaluationItem().getId()));
            response.setMaxScore(result.getEvaluationItem().getMaxScore());
            responses.add(response);
        }

        return ResponseEntity.ok(responses);
    }
    public List<EvaluationItemResult> findByCandidateIdAsEntity(Long candidateId) {
        return resultRepository.findByCandidateId(candidateId);

    }

    @Transactional
    public EvaluationItemResultResponse updateResult(EvaluationItemResultRequest request) {
        // Mevcut kaydı bul
        EvaluationItemResult entity = resultRepository.findById(request.getId())
                .orElseThrow(() -> new RuntimeException("EvaluationItemResult bulunamadı"));

        // Gerekli alanları güncelle
        entity.setCandidateAnswer(request.getCandidateAnswer());
        entity.setResult(request.getResult());
        entity.setNote(request.getNote());

        // Eğer başka alanlar da güncellenecekse burada ekleyebilirsin

        // Kaydı kaydet ve DTO'ya dönüştür
        EvaluationItemResult updated = resultRepository.save(entity);
        return mapper.toDto(updated);
    }

    public Page<EvaluationItemResultResponse> findAllWithPagination(Long personnelId, EvaluationItemResultFilterDTO filterDTO, PaginationRequestDTO paginationRequest) {
        int page = paginationRequest.getPage();
        int size = paginationRequest.getSize();
        PageRequest pageRequest = PageRequest.of(page, size);
        List<EvaluationItemResult> results = resultRepository.findAll();
        if (personnelId != null) {
            results = results.stream().filter(r -> r.getPersonnel() != null && r.getPersonnel().getId().equals(personnelId)).toList();
        }
        // Filtreleme
        if (filterDTO.getEvaluationId() != null) {
            results = results.stream().filter(r -> r.getEvaluation() != null && r.getEvaluation().getId().equals(filterDTO.getEvaluationId())).toList();
        }
        if (filterDTO.getTitle() != null) {
            results = results.stream().filter(r -> r.getEvaluationItem() != null && r.getEvaluationItem().getTitle() != null && r.getEvaluationItem().getTitle().contains(filterDTO.getTitle())).toList();
        }
        if (filterDTO.getEvaluationQuestion() != null) {
            results = results.stream().filter(r -> r.getEvaluationQuestion() != null && r.getEvaluationQuestion().contains(filterDTO.getEvaluationQuestion())).toList();
        }
        if (filterDTO.getMaxScore() != null) {
            results = results.stream().filter(r -> r.getEvaluationItem() != null && r.getEvaluationItem().getMaxScore() != null && r.getEvaluationItem().getMaxScore().equals(filterDTO.getMaxScore())).toList();
        }
        // EvaluationGroupId ile filtreleme
        if (filterDTO.getEvaluationGroupId() != null) {
            results = results.stream().filter(r -> {
                if (r.getEvaluationItem() == null) return false;
                List<com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup> groups = evaluationItemListService.findEvaluationGroupByEvaluationItemId(r.getEvaluationItem().getId());
                return groups.stream().anyMatch(g -> g.getId().equals(filterDTO.getEvaluationGroupId()));
            }).toList();
        }
        // EvaluationGroupName ile filtreleme
        if (filterDTO.getEvaluationGroupName() != null && !filterDTO.getEvaluationGroupName().isEmpty()) {
            results = results.stream().filter(r -> {
                if (r.getEvaluationItem() == null) return false;
                List<com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup> groups = evaluationItemListService.findEvaluationGroupByEvaluationItemId(r.getEvaluationItem().getId());
                return groups.stream().anyMatch(g -> g.getName() != null && g.getName().equalsIgnoreCase(filterDTO.getEvaluationGroupName()));
            }).toList();
        }
        if (filterDTO.getCandidateFirstName() != null) {
            results = results.stream().filter(r -> r.getCandidate() != null && r.getCandidate().getFirstName() != null && r.getCandidate().getFirstName().contains(filterDTO.getCandidateFirstName())).toList();
        }
        if (filterDTO.getCandidateLastName() != null) {
            results = results.stream().filter(r -> r.getCandidate() != null && r.getCandidate().getLastName() != null && r.getCandidate().getLastName().contains(filterDTO.getCandidateLastName())).toList();
        }
        // Pagination
        int start = (int) pageRequest.getOffset();
        int end = Math.min((start + pageRequest.getPageSize()), results.size());
        List<EvaluationItemResultResponse> pagedResults = results.subList(start, end).stream().map(result -> {
            EvaluationItemResultResponse dto = mapper.toDto(result);
            EvaluationItem item = result.getEvaluationItem();
            if (item != null) {
                dto.setMaxScore(item.getMaxScore());
                dto.setEvaluationTitle(item.getTitle());
                String groupName = evaluationItemServiceImpl.getEvaluationGroupNameByItemId(item.getId());
                dto.setEvaluationGroupName(groupName);
            }
            // Aday adı ve soyadı birleştir
            String first = dto.getCandidateFirstName() != null ? dto.getCandidateFirstName() : "";
            String last = dto.getCandidateLastName() != null ? dto.getCandidateLastName() : "";
            String full = (first + " " + last).trim();
            dto.setCandidateFullName(full);
            return dto;
        }).toList();
        return new PageImpl<>(pagedResults, pageRequest, results.size());
    }
    // Export işlemi için: Tüm alanları dolduran özel metot
    @Override
    public List<EvaluationItemResultResponse> readForExport() {
        List<EvaluationItemResult> results = resultRepository.findAll();
        List<EvaluationItemResultResponse> responses = new ArrayList<>();
        for (EvaluationItemResult result : results) {
            EvaluationItemResultResponse response = mapper.toDto(result);
            if (result.getCandidate() != null) {
                response.setCandidateFirstName(result.getCandidate().getFirstName());
                response.setCandidateLastName(result.getCandidate().getLastName());
                String first = result.getCandidate().getFirstName() != null ? result.getCandidate().getFirstName() : "";
                String last = result.getCandidate().getLastName() != null ? result.getCandidate().getLastName() : "";
                String full = (first + " " + last).trim();
                response.setCandidateFullName(full);
            } else {
                response.setCandidateFullName("");
            }
            EvaluationItem item = result.getEvaluationItem();
            if (item != null) {
                response.setMaxScore(item.getMaxScore());
                response.setEvaluationTitle(item.getTitle());
                String groupName = evaluationItemServiceImpl.getEvaluationGroupNameByItemId(item.getId());
                response.setEvaluationGroupName(groupName);
            }
            responses.add(response);
        }
        return responses;
    }
    public EvaluationItemResultResponse readWithDetails(Long id) {

        EvaluationItemResult result = resultRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Not found"));

        EvaluationItemResultResponse response = mapper.toDto(result);

        if (result.getEvaluationItem() != null) {

            // maxScore doldur
            response.setMaxScore(result.getEvaluationItem().getMaxScore());

            // evaluationGroupName doldur
            String groupName =
                    evaluationItemServiceImpl.getEvaluationGroupNameByItemId(
                            result.getEvaluationItem().getId());

            response.setEvaluationGroupName(groupName);
        }

        return response;
    }

    public List<EvaluationItemResult> findByPersonnelIdAsEntity(Long personnelId) {
        return resultRepository.findByPersonnelId(personnelId);
    }

    public void deleteByEvaluationId(Long id){
        resultRepository.deleteByEvaluationId(id);
    }

}
