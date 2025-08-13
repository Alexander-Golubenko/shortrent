import React, { useState } from 'react';
import ImageModal from './ImageModal';

export default function Gallery({ images, className = '' }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className={`bg-gray-200 rounded-lg flex items-center justify-center h-48 ${className}`}>
        <span className="text-gray-500">No images available</span>
      </div>
    );
  }

  const openModal = (index) => {
    setCurrentIndex(index);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <>
      <div className={`grid gap-2 ${className}`}>
        {/* Основное изображение */}
        {images.length === 1 ? (
          <img
            src={images[0].image}
            alt="Property"
            className="w-full h-64 object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => openModal(0)}
          />
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {/* Первое изображение - большое */}
            <div className="col-span-2">
              <img
                src={images[0].image}
                alt="Property"
                className="w-full h-64 object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => openModal(0)}
              />
            </div>
            
            {/* Остальные изображения - маленькие */}
            {images.slice(1, 5).map((img, index) => (
              <div key={img.id} className="relative">
                <img
                  src={img.image}
                  alt="Property"
                  className="w-full h-32 object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                  onClick={() => openModal(index + 1)}
                />
                {/* Показать "+N" на последнем изображении если их больше 5 */}
                {index === 3 && images.length > 5 && (
                  <div 
                    className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center cursor-pointer"
                    onClick={() => openModal(index + 1)}
                  >
                    <span className="text-white text-xl font-semibold">
                      +{images.length - 5}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Модальное окно */}
      <ImageModal
        isOpen={isModalOpen}
        onClose={closeModal}
        images={images}
        currentIndex={currentIndex}
        onNext={nextImage}
        onPrev={prevImage}
      />
    </>
  );
}