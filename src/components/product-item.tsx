import { Product } from "@/types";
import TransitionLink from "./transition-link";
import { useNavigate } from "react-router-dom";
import { Button } from "zmp-ui";
import { useAddToCart } from "@/hooks";
import QuantityInput from "./quantity-input";
import { resolveImageUrl } from "@/utils/image";

export interface ProductItemProps {
  product: Product;
  replace?: boolean;
}

export default function ProductItem(props: ProductItemProps) {
  const navigate = useNavigate();
  const { addToCart, cartQuantity } = useAddToCart(props.product);
  const hasVariants = Array.isArray(props.product.variants) && props.product.variants.length > 0;
  const stockQty = Number(props.product.availableQty ?? props.product.qty ?? props.product.variants?.reduce((sum, variant) => sum + (Number(variant.availableQty ?? variant.qty) || 0), 0) ?? 0);

  return (
    <div className="flex flex-col cursor-pointer group bg-section rounded-2xl border border-black/5 overflow-hidden">
      <TransitionLink
        to={`/product/${props.product._id}`}
        replace={props.replace}
        className="p-2 pb-1"
      >
        {({ isTransitioning }) => (
          <>
            <img
              src={resolveImageUrl(props.product.thumbnail || props.product.image)}
              className="w-full aspect-square object-cover rounded-xl bg-background"
              style={{ viewTransitionName: isTransitioning ? `product-image-${props.product._id}` : undefined }}
              alt={props.product.title}
              loading="lazy"
            />
            <div className="pt-2 pb-1">
              <div className="text-xs min-h-9 line-clamp-2 font-medium">{props.product.title}</div>
              <div className="mt-1 text-2xs text-subtitle">
                {stockQty > 0 ? `Còn hàng: ${stockQty}` : "Liên hệ kiểm tra hàng"}
              </div>
            </div>
          </>
        )}
      </TransitionLink>
      <div className="p-2 pt-1 mt-auto">
        {hasVariants ? (
          <Button variant="secondary" size="small" fullWidth disabled={stockQty <= 0} onClick={() => navigate(`/product/${props.product._id}`)}>
            {stockQty > 0 ? "Chọn phân loại" : "Tạm hết hàng"}
          </Button>
        ) : cartQuantity === 0 ? (
          <Button variant="secondary" size="small" fullWidth disabled={stockQty <= 0} onClick={() => addToCart(1, { toast: true })}>
            {stockQty > 0 ? "Thêm vào giỏ" : "Tạm hết hàng"}
          </Button>
        ) : (
          <QuantityInput value={cartQuantity} onChange={addToCart} />
        )}
      </div>
    </div>
  );
}
