package lk.autocare.inventory;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import lk.autocare.common.error.BusinessRuleException;
import lk.autocare.common.error.NotFoundException;
import lk.autocare.common.id.CodeGenerator;
import lk.autocare.common.id.CodeType;
import lk.autocare.inventory.dto.MovementRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.simple.JdbcClient;

@ExtendWith(MockitoExtension.class)
class StockServiceTest {

    @Mock InventoryItemRepository items;
    @Mock StockMovementRepository movements;
    @Mock StockMovementRowRepository rows;
    @Mock CodeGenerator codes;
    @Mock JdbcClient jdbc;
    @InjectMocks StockService service;

    InventoryItem item;

    @BeforeEach
    void setUp() {
        item = item(10, 5, false);
        lenient().when(items.findForUpdate("IT-0001")).thenReturn(Optional.of(item));
        lenient().when(codes.next(CodeType.STOCK_MOVEMENT)).thenReturn("SM-0001");
        lenient().when(movements.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    static InventoryItem item(int quantity, int lowStockLevel, boolean allowBackorder) {
        InventoryItem item = InventoryItem.create("IT-0001");
        item.changeDetails(
                null, "Oil Filter", "OF-1", null, BigDecimal.TEN, lowStockLevel, allowBackorder, null, null);
        item.setQtyInStock(quantity);
        return item;
    }

    @Test
    void consumptionTakesStockAndStoresAMinusQuantity() {
        service.consumeForJobCard("IT-0001", 3, "JC-0146");

        ArgumentCaptor<StockMovement> saved = ArgumentCaptor.forClass(StockMovement.class);
        verify(movements).save(saved.capture());
        assertThat(saved.getValue().getType()).isEqualTo(MovementType.CONSUMPTION);
        assertThat(saved.getValue().getQuantity()).isEqualTo(-3);
        assertThat(saved.getValue().getBalanceAfter()).isEqualTo(7);
        assertThat(saved.getValue().getReference()).isEqualTo("JC-0146");
        assertThat(item.getQtyInStock()).isEqualTo(7);
        assertThat(item.getLastAlertAt()).isNull();
    }

    @Test
    void alertIsRaisedOnlyWhenStockCrossesTheLevel() {
        service.consumeForJobCard("IT-0001", 5, "JC-0146"); // 10 -> 5
        var first = item.getLastAlertAt();
        assertThat(first).isNotNull();

        service.consumeForJobCard("IT-0001", 1, "JC-0146"); // already low
        assertThat(item.getLastAlertAt()).isEqualTo(first);
    }

    @Test
    void stockCannotGoBelowZeroWithoutBackorder() {
        assertThatThrownBy(() -> service.consumeForJobCard("IT-0001", 11, "JC-0146"))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Only 10 of Oil Filter in stock.");
        assertThat(item.getQtyInStock()).isEqualTo(10);
        verify(movements, never()).save(any());
    }

    @Test
    void backorderItemsMayGoBelowZero() {
        InventoryItem backorder = item(2, 5, true);
        when(items.findForUpdate("IT-0002")).thenReturn(Optional.of(backorder));

        service.consumeForJobCard("IT-0002", 5, "JC-0146");

        assertThat(backorder.getQtyInStock()).isEqualTo(-3);
    }

    @Test
    void refusesWrongInput() {
        LocalDate tomorrow = LocalDate.now(StockService.CENTRE_ZONE).plusDays(1);
        assertRefused(new MovementRequest("IT-0001", MovementType.RECEIPT, 1, tomorrow, null, null));
        assertRefused(new MovementRequest("IT-0001", MovementType.RECEIPT, -1, null, null, null));
        assertRefused(new MovementRequest("IT-0001", MovementType.ISSUE, 0, null, null, null));
        assertRefused(new MovementRequest("IT-0001", MovementType.ADJUSTMENT, 0, null, null, null));
        assertRefused(new MovementRequest("IT-0001", MovementType.CONSUMPTION, 1, null, null, null));
        assertThat(item.getQtyInStock()).isEqualTo(10);
    }

    private void assertRefused(MovementRequest request) {
        assertThatThrownBy(() -> service.record(request)).isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void unknownItemIsNotFound() {
        when(items.findForUpdate("IT-9999")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.consumeForJobCard("IT-9999", 1, "JC-0146"))
                .isInstanceOf(NotFoundException.class);
    }

    @Test
    void statusFollowsTheLowStockLevel() {
        assertThat(StockStatus.of(0, 5)).isEqualTo(StockStatus.OUT_OF_STOCK);
        assertThat(StockStatus.of(-2, 5)).isEqualTo(StockStatus.OUT_OF_STOCK);
        assertThat(StockStatus.of(5, 5)).isEqualTo(StockStatus.LOW_STOCK);
        assertThat(StockStatus.of(6, 5)).isEqualTo(StockStatus.IN_STOCK);
    }
}
