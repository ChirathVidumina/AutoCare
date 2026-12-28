package lk.autocare.common.paging;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

class PageResponseTest {

    @Test
    void pagesStartAtOneInTheApi() {
        Pageable secondPage = PageRequests.of(2, 7, Sort.unsorted());
        var page = new PageImpl<>(List.of("h", "i", "j", "k", "l", "m", "n"), secondPage, 15);

        PageResponse<String> response = PageResponse.of(page);

        assertThat(response.page()).isEqualTo(2);
        assertThat(response.size()).isEqualTo(7);
        assertThat(response.totalItems()).isEqualTo(15);
        assertThat(response.totalPages()).isEqualTo(3);
    }

    @Test
    void unsafeValuesAreCorrected() {
        assertThat(PageRequests.of(0, 500, Sort.unsorted()).getPageNumber()).isZero();
        assertThat(PageRequests.of(0, 500, Sort.unsorted()).getPageSize())
                .isEqualTo(PageRequests.MAX_SIZE);
        assertThat(PageRequests.of(3, 0, Sort.unsorted()).getPageSize()).isEqualTo(1);
    }
}
