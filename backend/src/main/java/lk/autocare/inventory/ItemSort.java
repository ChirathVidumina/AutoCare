package lk.autocare.inventory;

import org.springframework.data.domain.Sort;

/** The sort choices of the item list. An enum, so clients can't sort by any column they like. */
public enum ItemSort {
    ID(Sort.by("itemId")),
    NAME(Sort.by("name")),
    PRICE_ASC(Sort.by("unitPrice")),
    PRICE_DESC(Sort.by("unitPrice").descending()),
    QUANTITY_ASC(Sort.by("qtyInStock")),
    QUANTITY_DESC(Sort.by("qtyInStock").descending());

    private final Sort sort;

    ItemSort(Sort sort) {
        this.sort = sort;
    }

    /** The ID comes last, so rows with the same value never jump between pages. */
    Sort toSort() {
        return sort.and(Sort.by("itemId"));
    }
}
