import React from 'react';
import ProductCard from './ProductCard';
import { Product } from '../data/mockData';
import './ProductSection.css';

interface ProductSectionProps {
  title?: string;
  subtitle?: string;
  products: Product[];
  onlyGrid?: boolean;
}

export default function ProductSection({
  title,
  subtitle,
  products,
  onlyGrid = false,
}: ProductSectionProps) {
  // Nếu bật onlyGrid thì chỉ trả về phần lưới sản phẩm, bỏ khung và tiêu đề
  if (onlyGrid) {
    return (
      <div className="row">
        {products.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    );
  }

  return (
    <div className="section-two">
      <div className="container container-2">
        <div className="row">
          <div className="col-12">
            <div className="inner-header-2">
              {title && <h2 className="inner-title-2">{title}</h2>}
              {subtitle && <p className="inner-desc-2">{subtitle}</p>}
            </div>
          </div>
        </div>

        <div className="row">
          {products.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </div>
    </div>
  );
}