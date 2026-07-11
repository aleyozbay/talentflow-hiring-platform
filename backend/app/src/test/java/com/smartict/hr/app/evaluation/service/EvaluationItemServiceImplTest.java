package com.smartict.hr.app.evaluation.service;

import com.smartict.hr.app.evaluation.dto.EvaluationItemRequest;
import com.smartict.hr.app.evaluation.dto.EvaluationItemResponse;
import com.smartict.hr.app.evaluation.entity.Evaluation;
import com.smartict.hr.app.evaluation.entity.EvaluationItem;
import com.smartict.hr.app.evaluation.entity.EvaluationItemResult;
import com.smartict.hr.app.evaluation.mapper.EvaluationItemMapper;
import com.smartict.hr.app.evaluation.repository.EvaluationItemRepository;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListRequestDTO;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListResponseDTO;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.app.evaluationGroup.service.EvaluationGroupService;
import com.smartict.hr.app.evaluationGroup.service.EvaluationItemListService;
import com.smartict.hr.app.evaluationGroup.service.EvaluationItemListServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EvaluationItemServiceImplTest {

    @Mock
    private EvaluationItemRepository evaluationItemRepository;

    @Mock
    private EvaluationGroupService evaluationGroupService;

    @Mock
    private EvaluationItemListServiceImpl evaluationItemListServiceImpl;

    @Mock
    private EvaluationServiceImpl evaluationServiceImpl;

    @Mock
    private EvaluationItemResultServiceImpl evaluationItemResultServiceImpl;

    @Mock
    private EvaluationItemListService evaluationItemListService;

    @Mock
    private EvaluationItemMapper evaluationItemMapper;

    @InjectMocks
    private EvaluationItemServiceImpl evaluationItemServiceImpl;

    @Test
    @DisplayName("Creates evaluation item successfully")
    void testCreateEvaluationItem() {
        EvaluationItemRequest request = new EvaluationItemRequest();
        request.setEvaluationId(1L);
        request.setEvaluationGroupId(2L);

        Evaluation evaluation = new Evaluation();
        EvaluationItem entity = new EvaluationItem();
        entity.setId(10L);

        when(evaluationServiceImpl.findById(1L)).thenReturn(evaluation);
        when(evaluationItemMapper.toEntity(request)).thenReturn(entity);
        when(evaluationItemRepository.save(entity)).thenReturn(entity);

        EvaluationItemResponse response = new EvaluationItemResponse();
        when(evaluationItemMapper.toDto(entity)).thenReturn(response);

        EvaluationItemResponse result = evaluationItemServiceImpl.create(request);

        assertNotNull(result);
        verify(evaluationItemListServiceImpl).create(any(EvaluationItemListRequestDTO.class));
    }

    @Test
    @DisplayName("Finds evaluation item by ID successfully")
    void testFindById_Success() {
        EvaluationItem item = new EvaluationItem();
        item.setId(1L);

        when(evaluationItemRepository.findById(1L)).thenReturn(Optional.of(item));

        EvaluationItem result = evaluationItemServiceImpl.findById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
    }

    @Test
    @DisplayName("Throws exception when evaluation item ID not found")
    void testFindById_NotFound() {
        when(evaluationItemRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> evaluationItemServiceImpl.findById(99L));
    }

    @Test
    @DisplayName("Deletes evaluation item successfully when exists")
    void testDeleteEvaluationItem() {
        EvaluationItem item = new EvaluationItem();
        when(evaluationItemRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(item));

        boolean deleted = evaluationItemServiceImpl.delete(1L);

        assertTrue(deleted);
        verify(evaluationItemListServiceImpl).deleteByEvaluationItemId(1L);
        verify(evaluationItemRepository).delete(item);
    }

    @Test
    @DisplayName("Returns false when deleting non-existent evaluation item")
    void testDeleteEvaluationItem_NotFound() {
        when(evaluationItemRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.empty());

        boolean deleted = evaluationItemServiceImpl.delete(1L);

        assertFalse(deleted);
    }

    @Test
    @DisplayName("Returns evaluation items by evaluation ID")
    void testFindByEvaluationId() {
        EvaluationItem item1 = new EvaluationItem();
        EvaluationItem item2 = new EvaluationItem();
        when(evaluationItemRepository.findEvaluationItemsByEvaluation_Id(1L)).thenReturn(List.of(item1, item2));

        List<EvaluationItem> items = evaluationItemServiceImpl.findByEvaluationId(1L);

        assertEquals(2, items.size());
    }

    @Test
    @DisplayName("Returns evaluation group name by item ID")
    void testGetEvaluationGroupNameByItemId() {
        EvaluationItemListResponseDTO listDTO = new EvaluationItemListResponseDTO();
        listDTO.setEvaluationGroupId(5L);
        when(evaluationItemListServiceImpl.findByEvaluationItemId(1L)).thenReturn(List.of(listDTO));

        EvaluationGroup group = new EvaluationGroup();
        group.setName("Group A");
        when(evaluationGroupService.findById(5L)).thenReturn(group);

        String groupName = evaluationItemServiceImpl.getEvaluationGroupNameByItemId(1L);

        assertEquals("Group A", groupName);
    }

    @Test
    @DisplayName("Returns true if no results exist for evaluation item")
    void testDeleteControl_True() {
        when(evaluationItemResultServiceImpl.findByEvaluationItemId(1L)).thenReturn(List.of());

        boolean result = evaluationItemServiceImpl.deleteControl(1L);

        assertTrue(result);
    }

    @Test
    @DisplayName("Returns false if results exist for evaluation item")
    void testDeleteControl_False() {
        EvaluationItemResult resultItem = new EvaluationItemResult();
        when(evaluationItemResultServiceImpl.findByEvaluationItemId(1L)).thenReturn(List.of(resultItem));

        boolean result = evaluationItemServiceImpl.deleteControl(1L);

        assertFalse(result);
    }
    @Test
    @DisplayName("Updates evaluation item with groups successfully")
    void updateWithGroups_ShouldUpdateAndReturnResponse() {
        // Arrange
        Long id = 1L;
        Long evalId = 10L;
        Long groupId = 20L;

        EvaluationItemRequest request = new EvaluationItemRequest();
        request.setId(id);
        request.setEvaluationId(evalId);
        request.setEvaluationGroupId(groupId);

        EvaluationItem existingItem = new EvaluationItem();
        existingItem.setId(id);

        EvaluationItem savedItem = new EvaluationItem();
        savedItem.setId(id);


        when(evaluationItemRepository.findById(id)).thenReturn(java.util.Optional.of(existingItem));
        when(evaluationItemRepository.save(any(EvaluationItem.class))).thenReturn(savedItem);

        // Act
        EvaluationItemResponse response = evaluationItemServiceImpl.updateWithGroups(request);

        // Assert
        assertNotNull(response);

        // Verify repository interactions
        verify(evaluationItemRepository).findById(id);
        verify(evaluationItemRepository).save(existingItem);
    }



    @Test
    void updateWithGroups_ShouldThrowException_WhenIdIsNull() {
        // Arrange
        EvaluationItemRequest request = new EvaluationItemRequest();
        request.setId(null);

        // Act & Assert
        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> evaluationItemServiceImpl.updateWithGroups(request)
        );

        assertEquals("ID alanı güncellemeler için gereklidir", ex.getMessage());
        verifyNoInteractions(evaluationItemRepository); // repo should not be touched
    }






}