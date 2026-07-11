package com.smartict.hr.app.question.service;

import com.smartict.hr.app.question.dto.LabelRequestDTO;
import com.smartict.hr.app.question.dto.LabelResponseDTO;
import com.smartict.hr.app.question.entity.Label;
import com.smartict.hr.app.question.mapper.LabelMapper;
import com.smartict.hr.app.question.repository.LabelRepository;
import com.smartict.hr.base.service.BaseServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import com.smartict.hr.app.question.repository.QuestionLabelRepository;

import java.util.ArrayList;
import java.util.List;


@Service
public class LabelServiceImpl extends BaseServiceImpl<Label, LabelRequestDTO, LabelResponseDTO> implements LabelService {

    private final LabelRepository labelRepository;
    private final QuestionLabelRepository questionLabelRepository;

    public LabelServiceImpl(
            LabelRepository repository,
            LabelMapper mapper,
            QuestionLabelRepository questionLabelRepository
    ) {
        super(repository, mapper);
        this.labelRepository = repository;
        this.questionLabelRepository = questionLabelRepository;
    }

    // ID'ye göre Label getirir; yoksa EntityNotFoundException fırlatır
    public Label findById(Long id) {
        return labelRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Personnel with id " + id + " not found"));
    }

    // Verilen ID listesine göre Label kayıtlarını döndürür
    public List<Label> findAllById(List<Long> ids) {
        List<Label> labels = new ArrayList<>();
        for(int i = 0; i<ids.size();i++) {
            labels.add(labelRepository.findById(ids.get(i)).get());
        }
        return labels;
    }
    @Override
    public boolean delete(Long id) {
        if (!deleteControl(id)) {
            throw new RuntimeException(
                    "Bu etiket kullanıldığı için silinemez."
            );
        }
        return super.delete(id);
    }

    public boolean deleteControl(Long labelId) {
        boolean usedInQuestion = !questionLabelRepository.findByLabelId(labelId).isEmpty();
        return !usedInQuestion;
    }
    @Override
    public LabelResponseDTO create(LabelRequestDTO dto) {

        if (labelRepository.existsByNameIgnoreCase(dto.getName().trim())) {
            throw new RuntimeException("Bu isimde bir etiket zaten mevcut.");
        }

        return super.create(dto);
    }
}