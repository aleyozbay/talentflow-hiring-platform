package com.smartict.hr.common.export.dto;

import lombok.Data;
import java.util.List;

@Data
public class ExportConfigDTO {
    private List<String> fieldNames;
    private List<String> headers;
}
