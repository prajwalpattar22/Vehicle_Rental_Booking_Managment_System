package com.vrbms.dto;

import java.math.BigDecimal;

/** Price breakdown shown to the user before they confirm a booking. */
public record PriceQuote(
        long days,
        BigDecimal dailyRate,
        BigDecimal subtotal,
        int discountPercent,
        BigDecimal discountAmount,
        BigDecimal total,
        String discountReason,
        String promoCode) {
}
