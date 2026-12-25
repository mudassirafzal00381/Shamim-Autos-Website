-- The other side of each link, so looking a product, customer or coupon up from there reads an index.
CREATE INDEX "StockMovement_createdAt_idx" ON "StockMovement"("createdAt");
CREATE INDEX "ProductRelation_relatedId_idx" ON "ProductRelation"("relatedId");
CREATE INDEX "WishlistItem_productId_idx" ON "WishlistItem"("productId");
CREATE INDEX "CartItem_variantId_idx" ON "CartItem"("variantId");
CREATE INDEX "BlogPostProduct_productId_idx" ON "BlogPostProduct"("productId");
CREATE INDEX "LookbookProduct_productId_idx" ON "LookbookProduct"("productId");
CREATE INDEX "ProductImage_variantId_idx" ON "ProductImage"("variantId");
CREATE INDEX "Review_customerId_idx" ON "Review"("customerId");
CREATE INDEX "QuoteRequest_customerId_idx" ON "QuoteRequest"("customerId");
CREATE INDEX "Order_couponId_idx" ON "Order"("couponId");
