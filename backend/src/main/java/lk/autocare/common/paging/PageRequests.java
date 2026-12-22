package lk.autocare.common.paging;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

/** Turns the API's 1-based page and size into a safe Spring Pageable. */
public final class PageRequests {

    public static final int DEFAULT_SIZE = 10;
    public static final int MAX_SIZE = 100;

    private PageRequests() {}

    public static Pageable of(int page, int size, Sort sort) {
        int safePage = Math.max(page, 1) - 1;
        int safeSize = Math.clamp(size, 1, MAX_SIZE);
        return PageRequest.of(safePage, safeSize, sort);
    }
}
