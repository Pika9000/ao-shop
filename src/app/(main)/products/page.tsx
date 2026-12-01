'use client';

import { useState } from 'react';
import Link from 'next/link';
import './product.css';

import ProductSection from '@/components/ProductSection';
import { ALL_PRODUCTS } from '@/data/mockData';

const SORT_OPTIONS = [
  'Giá thấp nhất',
  'Sale từ 99k',
  'Sale 10%',
  'Sale 20%',
  'Sale 30%',
  'Giảm giá nhiều nhất',
  'Giảm giá % nhiều nhất',
  'Bán chạy nhất',
];

export default function ProductPage() {
  const [selectedSort, setSelectedSort] = useState('Giá thấp nhất');

  return (
    <div className="ProductPage">
      {/* Section 1: Tiêu đề trang */}
      <div className="section-one">
        <div className="container-one">
          <div className="inner-wrap">
            <h1>SẢN PHẨM</h1>
          </div>
        </div>
      </div>

      {/* Section 2: Breadcrumb */}
      <div className="section-two">
        <div className="container-two">
          <div className="inner-wrap">
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb inner-breadcrumb">
                <li className="breadcrumb-item">
                  <Link href="/">Trang chủ</Link>
                </li>
                <li className="breadcrumb-item active" aria-current="page">
                  Sản phẩm
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      {/* Section 3: Thanh tab danh mục, bộ lọc sắp xếp và nội dung sản phẩm */}
      <div className="section-three">
        <div className="container-three">
          <div className="inner-wrap">
            <ul className="nav nav-underline inner-tabs" role="tablist">
              <li className="nav-item" role="presentation">
                <button
                  type="button"
                  className="nav-link active"
                  data-bs-toggle="tab"
                  data-bs-target="#tab-all"
                  role="tab"
                  aria-selected="true"
                >
                  TẤT CẢ
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  type="button"
                  className="nav-link"
                  data-bs-toggle="tab"
                  data-bs-target="#tab-shirt-polo"
                  role="tab"
                  aria-selected="false"
                >
                  ÁO POLO
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  type="button"
                  className="nav-link"
                  data-bs-toggle="tab"
                  data-bs-target="#tab-jacket"
                  role="tab"
                  aria-selected="false"
                >
                  ÁO KHOÁC
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  type="button"
                  className="nav-link"
                  data-bs-toggle="tab"
                  data-bs-target="#tab-shirt"
                  role="tab"
                  aria-selected="false"
                >
                  ÁO SƠ MI
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  type="button"
                  className="nav-link"
                  data-bs-toggle="tab"
                  data-bs-target="#tab-ao-phong"
                  role="tab"
                  aria-selected="false"
                >
                  ÁO PHÔNG
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  type="button"
                  className="nav-link"
                  data-bs-toggle="tab"
                  data-bs-target="#tab-tshirt"
                  role="tab"
                  aria-selected="false"
                >
                  ÁO THUN
                </button>
              </li>
            </ul>

            {/* Bộ lọc sắp xếp nằm dưới nav và trên danh sách sản phẩm */}
            <div className="dropdown inner-sort">
              <div className="inner-icon-sort">
                <i className="fi fi-rr-filter-list"></i>
              </div>
              <div className="inner-title-sort">
                Sắp xếp theo:
              </div>
              <button
                type="button"
                className="dropdown-toggle inner-sort-btn"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <span>{selectedSort}</span>
                <i className="fi fi-rr-angle-small-down"></i>
              </button>

              <ul className="dropdown-menu inner-sort-menu">
                {SORT_OPTIONS.map((option) => (
                  <li key={option}>
                    <button
                      type="button"
                      className={`dropdown-item ${selectedSort === option ? 'active' : ''}`}
                      onClick={() => setSelectedSort(option)}
                    >
                      {option}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="tab-content inner-tab-content">
              <div className="tab-pane fade show active" id="tab-all" role="tabpanel">
                <ProductSection products={ALL_PRODUCTS} onlyGrid />
              </div>
              <div className="tab-pane fade" id="tab-shirt-polo" role="tabpanel">
                {/* Gắn danh sách Áo polo ở đây */}
              </div>
              <div className="tab-pane fade" id="tab-jacket" role="tabpanel">
                {/* Gắn danh sách Áo khoác ở đây */}
              </div>
              <div className="tab-pane fade" id="tab-shirt" role="tabpanel">
                {/* Gắn danh sách Áo sơ mi ở đây */}
              </div>
              <div className="tab-pane fade" id="tab-ao-phong" role="tabpanel">
                {/* Gắn danh sách Áo phông ở đây */}
              </div>
              <div className="tab-pane fade" id="tab-tshirt" role="tabpanel">
                {/* Gắn danh sách Áo thun ở đây */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}