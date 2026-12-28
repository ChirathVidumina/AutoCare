package lk.autocare.inventory;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import lk.autocare.ApiTestSupport;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockHttpSession;

class InventoryApiTest extends ApiTestSupport {

    static final String ITEMS = "/api/inventory/items";
    static final String MOVEMENTS = "/api/inventory/movements";

    static String item(String partNumber, String quantity, int lowLevel) {
        return """
                {"name":"Test %1$s","partNumber":"%1$s","categoryId":"CAT-0005","unitPrice":1500.50,
                 "quantity":%2$s,"lowStockLevel":%3$d,"allowBackorder":false}
                """.formatted(partNumber, quantity, lowLevel);
    }

    static String movement(String itemId, String type, int quantity, String reference) {
        return """
                {"itemId":"%s","type":"%s","quantity":%d,"reference":"%s"}
                """.formatted(itemId, type, quantity, reference);
    }

    String create(String partNumber, int quantity, int lowLevel, MockHttpSession admin) throws Exception {
        return idOf(send(HttpMethod.POST, ITEMS, item(partNumber, "" + quantity, lowLevel), admin)
                .andExpect(status().isCreated()));
    }

    @Test
    void listsSearchesAndFilters() throws Exception {
        MockHttpSession staff = signIn(STAFF);
        read(ITEMS + "?search=IT-NOTHING", staff).andExpect(jsonPath("$.totalItems").value(0));
        read(ITEMS + "?status=OUT_OF_STOCK&size=100", staff)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].status", everyItem(is("OUT_OF_STOCK"))))
                .andExpect(jsonPath("$.items[*].id", hasItem("IT-0005")));
        read(ITEMS + "?status=LOW_STOCK&size=100", staff)
                .andExpect(jsonPath("$.items[*].id", hasItem("IT-0004")))
                .andExpect(jsonPath("$.items[*].id", not(hasItem("IT-0005"))));
        read(ITEMS + "?categoryId=CAT-0005&sort=PRICE_DESC", staff)
                .andExpect(jsonPath("$.items[*].categoryId", everyItem(is("CAT-0005"))));
        read(ITEMS + "/IT-0004", staff).andExpect(jsonPath("$.categoryName").exists());
        read(ITEMS + "/IT-9999", staff).andExpect(status().isNotFound());
        read("/api/inventory/low-stock", staff)
                .andExpect(jsonPath("$.items[*].id", hasItem("IT-0004")))
                .andExpect(jsonPath("$.items[*].status", not(hasItem("IN_STOCK"))));
    }

    @Test
    void createRecordsOpeningStockAndRefusesDuplicates() throws Exception {
        MockHttpSession admin = signIn(ADMIN);
        String id = create("T-OPEN", 12, 5, admin);
        read(MOVEMENTS + "?itemId=" + id, admin)
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].reference").value("Opening stock"))
                .andExpect(jsonPath("$.items[0].quantity").value(12))
                .andExpect(jsonPath("$.items[0].recordedBy").value("Kasun Perera"));

        send(HttpMethod.POST, ITEMS, item("t-open", "1", 5), admin).andExpect(status().isConflict());
        send(HttpMethod.POST, ITEMS, item("T-NEG", "-1", 5), admin).andExpect(status().is(422));
        send(HttpMethod.POST, ITEMS, item("T-CAT", "1", 5).replace("CAT-0005", "CAT-0001"), admin)
                .andExpect(status().is(422));
        send(HttpMethod.POST, ITEMS, "{}", admin)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.name").value("Item name is required"));
    }

    @Test
    void editRecordsTheDifferenceAndArchiveFreesThePartNumber() throws Exception {
        MockHttpSession admin = signIn(ADMIN);
        String id = create("T-EDIT", 20, 5, admin);

        send(HttpMethod.PUT, ITEMS + "/" + id, item("T-EDIT", "17", 5), admin)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quantity").value(17))
                .andExpect(jsonPath("$.lastAlertAt").doesNotExist());
        read(MOVEMENTS + "?itemId=" + id + "&type=ADJUSTMENT", admin)
                .andExpect(jsonPath("$.items[0].reference").value("Item edit"))
                .andExpect(jsonPath("$.items[0].quantity").value(-3));

        // No quantity sent: stock stays. A higher level alone makes the item low.
        send(HttpMethod.PUT, ITEMS + "/" + id, item("T-EDIT", "null", 30), admin)
                .andExpect(jsonPath("$.quantity").value(17))
                .andExpect(jsonPath("$.status").value("LOW_STOCK"))
                .andExpect(jsonPath("$.lastAlertAt").exists());

        send(HttpMethod.PATCH, ITEMS + "/" + id + "/archive", "", admin).andExpect(status().isNoContent());
        read(ITEMS + "/" + id, admin).andExpect(status().isNotFound());
        read(MOVEMENTS + "?itemId=" + id, admin).andExpect(jsonPath("$.totalItems").value(2));
        create("T-EDIT", 1, 0, admin);
    }

    @Test
    void movementsChangeStockAndFollowTheRules() throws Exception {
        MockHttpSession admin = signIn(ADMIN);
        String id = create("T-MOVE", 10, 5, admin);

        send(HttpMethod.POST, MOVEMENTS, movement(id, "RECEIPT", 5, "DN-1"), admin)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.balanceAfter").value(15))
                .andExpect(jsonPath("$.itemName").value("Test T-MOVE"));
        send(HttpMethod.POST, MOVEMENTS, movement(id, "ISSUE", 11, "JC-0146"), admin)
                .andExpect(jsonPath("$.quantity").value(-11))
                .andExpect(jsonPath("$.balanceAfter").value(4));
        read(ITEMS + "/" + id, admin).andExpect(jsonPath("$.lastAlertAt").exists());

        send(HttpMethod.POST, MOVEMENTS, movement(id, "ISSUE", 5, "JC-0146"), admin)
                .andExpect(status().is(422))
                .andExpect(jsonPath("$.message").value("Only 4 of Test T-MOVE in stock."));
        send(HttpMethod.POST, MOVEMENTS, movement(id, "ISSUE", 1, "JC-0143"), admin)
                .andExpect(status().is(422)); // already invoiced
        send(HttpMethod.POST, MOVEMENTS, movement(id, "CONSUMPTION", 1, "JC-0146"), admin)
                .andExpect(status().is(422));

        read(MOVEMENTS + "?search=dn-1&type=RECEIPT", admin).andExpect(jsonPath("$.totalItems").value(1));
        read(MOVEMENTS + "?itemId=" + id + "&to=2020-01-01", admin)
                .andExpect(jsonPath("$.totalItems").value(0));
        // Newest first
        read(MOVEMENTS + "?itemId=" + id, admin).andExpect(jsonPath("$.items[0].type").value("ISSUE"));
    }

    @Test
    void twoIssuesAtTheSameTimeCannotTakeTheSameStock() throws Exception {
        MockHttpSession admin = signIn(ADMIN);
        String id = create("T-RACE", 10, 0, admin);
        List<MockHttpSession> sessions = List.of(signIn(ADMIN), signIn(ADMIN), signIn(ADMIN), signIn(ADMIN));

        try (var pool = Executors.newFixedThreadPool(4)) {
            List<Callable<Integer>> calls = sessions.stream()
                    .<Callable<Integer>>map(s -> () -> send(
                                    HttpMethod.POST, MOVEMENTS, movement(id, "ISSUE", 4, ""), s)
                            .andReturn().getResponse().getStatus())
                    .toList();
            List<Integer> codes = pool.invokeAll(calls).stream().map(f -> f.resultNow()).sorted().toList();
            assertThat(codes).containsExactly(201, 201, 422, 422);
        }
        read(ITEMS + "/" + id, admin).andExpect(jsonPath("$.quantity").value(2));
    }

    @Test
    void summaryMatchesTheTable() throws Exception {
        long units = jdbc.sql("SELECT sum(qty_in_stock) FROM inventory_item WHERE NOT is_deleted")
                .query(Long.class).single();
        read("/api/inventory/summary", signIn(STAFF))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalUnits").value(units))
                .andExpect(jsonPath("$.lowStockCount").isNumber())
                .andExpect(jsonPath("$.inventoryValue").isNumber());
    }

    @Test
    void onlyAdministratorsAndStoreKeepersChangeStock() throws Exception {
        MockHttpSession staff = signIn(STAFF); // service advisor
        String receipt = movement("IT-0001", "ADJUSTMENT", 1, "count");
        send(HttpMethod.POST, MOVEMENTS, receipt, staff).andExpect(status().isForbidden());
        send(HttpMethod.POST, ITEMS, item("T-NO", "1", 1), staff).andExpect(status().isForbidden());
        send(HttpMethod.PUT, ITEMS + "/IT-0001", item("T-NO", "1", 1), staff).andExpect(status().isForbidden());
        send(HttpMethod.PATCH, ITEMS + "/IT-0001/archive", "", staff).andExpect(status().isForbidden());

        jdbc.sql("UPDATE staff SET system_role = 'STORE_KEEPER' WHERE user_id = 'USR-0002'").update();
        try {
            send(HttpMethod.POST, MOVEMENTS, receipt, staff).andExpect(status().isCreated());
        } finally {
            jdbc.sql("UPDATE staff SET system_role = 'SERVICE_ADVISOR' WHERE user_id = 'USR-0002'").update();
        }
    }
}
