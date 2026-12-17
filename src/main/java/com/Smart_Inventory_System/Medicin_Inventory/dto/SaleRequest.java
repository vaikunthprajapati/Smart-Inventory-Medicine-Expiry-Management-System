package com.Smart_Inventory_System.Medicin_Inventory.dto;

import java.util.List;

public record SaleRequest(List<SaleLineRequest> items) {
}
