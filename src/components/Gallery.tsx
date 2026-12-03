import React, { useState } from 'react';

interface GalleryProps {
  accentColor?: string;
}

const defaultGalleryImages = [
  {
    id: "gal-1",
    title: "Corte Degradê / Fade",
    category: "Cortes",
    image: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "gal-2",
    title: "Barba Modelada & Alinhada",
    category: "Barba",
    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "gal-3",
    title: "Corte Clássico & Social",
    category: "Cortes",
    image: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "gal-4",
    title: "Acabamento & Navalhete",
    category: "Barba",
    image: "https://images.unsplash.com/photo-1512690459411-b9245aed614b?auto=format&fit=crop&w=800&q=80"
  }
];

export const Gallery: React.FC<GalleryProps> = ({ accentColor = '#C8A97E' }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <section id="galeria" className="py-20 bg-[#0B0C0E] relative border-t border-zinc-800">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
          <span 
            className="text-xs font-semibold uppercase tracking-[0.2em] block mb-2"
            style={{ color: accentColor }}
          >
            Galeria de Trabalhos
          </span>
          <h2 className="font-cinzel text-3xl sm:text-4xl font-black text-white uppercase tracking-wider">
            Nossos Cortes
          </h2>
          <span className="md:hidden text-[10px] text-zinc-500 flex items-center justify-center gap-1 mt-2">
            Deslize para o lado para ver todos os cortes →
          </span>
        </div>

        {/* 4 Generic Items: Horizontal Netflix Peek on Mobile, 4-Cols on Desktop */}
        <div className="relative">
          <div className="flex md:grid md:grid-cols-4 gap-3.5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-none -mx-6 px-6 md:mx-0 md:px-0">
            {defaultGalleryImages.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedImage(item.image)}
                className="w-[72vw] max-w-[270px] md:w-auto shrink-0 snap-center group relative rounded-sm overflow-hidden bg-[#14161C] border border-zinc-800 hover:border-zinc-600 transition-all cursor-pointer h-[260px] sm:h-[300px] active:scale-[0.98]"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover filter contrast-110 group-hover:scale-105 transition-transform duration-500"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                {/* Tag */}
                <div className="absolute top-2.5 left-2.5">
                  <span 
                    className="px-2 py-0.5 rounded-xs bg-black/80 text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: accentColor }}
                  >
                    {item.category}
                  </span>
                </div>

                {/* Caption */}
                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="font-cinzel text-xs sm:text-sm font-bold text-white truncate">
                    {item.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal preview */}
        {selectedImage && (
          <div 
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
          >
            <div className="relative max-w-3xl max-h-[85vh] overflow-hidden rounded-sm border border-zinc-700">
              <img 
                src={selectedImage} 
                alt="Zoom" 
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
