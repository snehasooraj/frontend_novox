import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Image as ImageIcon, Upload, Trash2, Search, Filter, X, ImagePlus, Check, CheckCircle } from 'lucide-react';

const GalleryContent = ({ externalApprovals = [], setExternalApprovals }) => {
  const [images, setImages] = useState([
    { id: 1, url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', title: 'Campus Event 2024', category: 'Events' },
    { id: 2, url: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', title: 'Team Meeting', category: 'Academy' },
    { id: 3, url: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', title: 'Graduation Ceremony', category: 'Ceremony' },
    { id: 4, url: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', title: 'Seminar', category: 'Academy' },
    { id: 5, url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', title: 'Study Group', category: 'Academy' },
    { id: 6, url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', title: 'Library', category: 'Academy' },
  ]);

  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.defaultTab || 'gallery');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [pendingUploads, setPendingUploads] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [loadedImages, setLoadedImages] = useState({});
  
  // External Approval State per item
  const [approvalTags, setApprovalTags] = useState({});

  const fileInputRef = useRef(null);
  const filterRef = useRef(null);

  const tags = ['Events', 'Ceremony', 'Academy'];
  const filterCategories = ['All', ...tags];

  // Close filter dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFiles = (files) => {
    const newUploads = Array.from(files).map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      url: URL.createObjectURL(file),
      title: file.name.split('.')[0], // Remove extension for better display
      category: 'Events' // Default tag
    }));
    setPendingUploads(prev => [...prev, ...newUploads]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFiles(e.target.files);
    }
    // Reset file input so same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePendingUpload = (id) => {
    setPendingUploads(prev => prev.filter(item => item.id !== id));
  };

  const updatePendingTag = (id, newTag) => {
    setPendingUploads(prev => prev.map(item => 
      item.id === id ? { ...item, category: newTag } : item
    ));
  };

  const handleConfirmUpload = () => {
    const newImages = pendingUploads.map(item => ({
      id: Date.now() + Math.random(),
      url: item.url,
      title: item.title,
      category: item.category
    }));
    
    setImages(prev => [...newImages, ...prev]);
    setIsModalOpen(false);
    setPendingUploads([]);
  };

  const handleDeleteImage = (id) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const handleImageLoad = (id) => {
    setLoadedImages(prev => ({ ...prev, [id]: true }));
  };

  // External Approval Handlers
  const [animatingOut, setAnimatingOut] = useState(null);

  const handleTagSelection = (id, tag) => {
    setApprovalTags(prev => ({ ...prev, [id]: tag }));
  };

  const processExternalAction = (extImage, isApprove) => {
    setAnimatingOut(extImage.id);
    
    setTimeout(() => {
      if (isApprove) {
        const currentTag = approvalTags[extImage.id] || 'Events';
        const newImage = {
          id: Date.now() + Math.random(),
          url: extImage.url,
          title: extImage.title || 'External Map View',
          category: currentTag
        };
        setImages(prev => [newImage, ...prev]);
      }
      
      if(setExternalApprovals) {
        setExternalApprovals(prev => prev.filter(item => item.id !== extImage.id));
      }
      setAnimatingOut(null);
    }, 400); // 400ms to match animation duration
  };

  const approveExternalImage = (extImage) => {
    processExternalAction(extImage, true);
  };

  const rejectExternalImage = (extImageId) => {
    const ext = externalApprovals.find(e => e.id === extImageId);
    if(ext) processExternalAction(ext, false);
  };

  const filteredImages = images.filter(img => {
    const matchesSearch = img.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || img.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-6 bg-slate-50 min-h-full font-sans flex flex-col">
      <style>{`
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes scale-in {
          0% { opacity: 0; transform: scale(0.95); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes slide-out-right {
          0% { opacity: 1; transform: translateX(0); }
          100% { opacity: 0; transform: translateX(100%); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-scale-in {
          animation: scale-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-slide-out-right {
          animation: slide-out-right 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .glass-panel {
          background: rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }
      `}</style>

      {/* Header */}
      <div className="mb-6 animate-fade-in-up relative z-30">
        <h2 className="text-[20px] font-bold text-[#003F87]">Training Institute Gallery</h2>
        <p className="text-[13px] text-[#555F6B] mt-1">Manage and organize institutional media assets.</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-8 mb-8 border-b border-slate-200 animate-fade-in-up">
        <button 
          onClick={() => setActiveTab('gallery')}
          className={`pb-3 font-bold text-sm transition-colors relative ${activeTab === 'gallery' ? 'text-[#003F87]' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Main Gallery
          {activeTab === 'gallery' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#003F87] rounded-t-full"></div>}
        </button>
        <button 
          onClick={() => setActiveTab('requests')}
          className={`pb-3 font-bold text-sm transition-colors relative flex items-center gap-2 ${activeTab === 'requests' ? 'text-[#003F87]' : 'text-slate-500 hover:text-slate-700'}`}
        >
          External Requests
          {externalApprovals.length > 0 && (
            <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full shadow-sm animate-pulse">
              {externalApprovals.length}
            </span>
          )}
          {activeTab === 'requests' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#003F87] rounded-t-full"></div>}
        </button>
      </div>

      {/* Tab Content: Main Gallery */}
      {activeTab === 'gallery' && (
        <div className="flex-1 flex flex-col">
          <div className="flex flex-col md:flex-row justify-end items-start md:items-center mb-8 gap-4 animate-fade-in-up relative z-30">
            <div className="flex items-center gap-3 w-full md:w-auto relative z-40">
              <div className="relative flex-1 md:w-72 group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#003F87] transition-colors duration-300" size={18} />
                <input 
                  type="text" 
                  placeholder="Search images..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#003F87]/20 focus:border-[#003F87] transition-all duration-300 text-sm"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              
              <div className="relative" ref={filterRef}>
                <button 
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  className={`p-2.5 rounded-xl shadow-sm border transition-all duration-300 flex items-center gap-2
                    ${isFilterOpen || selectedCategory !== 'All' 
                      ? 'border-[#003F87] bg-blue-50 text-[#003F87]' 
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:shadow-md'}`}
                  title="Filter by Category"
                >
                  <Filter size={20} />
                  {selectedCategory !== 'All' && <span className="text-sm font-semibold pr-1">{selectedCategory}</span>}
                </button>
                
                {isFilterOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-xl z-30 py-2 animate-scale-in origin-top-right">
                    <div className="px-3 pb-2 mb-2 border-b border-slate-50 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Filter by Category
                    </div>
                    {filterCategories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => { setSelectedCategory(cat); setIsFilterOpen(false); }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center justify-between
                          ${selectedCategory === cat 
                            ? 'bg-blue-50/50 text-[#003F87] font-semibold' 
                            : 'text-slate-600 hover:bg-slate-50'}`}
                      >
                        {cat}
                        {selectedCategory === cat && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-[#003F87] hover:bg-blue-800 text-white px-5 py-2.5 rounded-xl font-semibold shadow-md shadow-blue-900/20 hover:shadow-lg hover:-translate-y-0.5 flex items-center gap-2 transition-all duration-300 whitespace-nowrap text-sm"
              >
                <Upload size={18} />
                Upload Media
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 z-10 relative">
            {filteredImages.length === 0 ? (
              <div className="col-span-full py-20 text-center text-slate-400 animate-fade-in-up">
                <div className="bg-white w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100">
                  <Search className="opacity-40" size={40} />
                </div>
                <p className="text-lg font-medium text-slate-600">No media found</p>
                <p className="text-sm mt-1">Try adjusting your search or filters.</p>
              </div>
            ) : (
              filteredImages.map((img, index) => (
                <div 
                  key={img.id} 
                  className="group relative rounded-2xl overflow-hidden bg-slate-100 shadow-sm hover:shadow-xl hover:shadow-blue-900/10 transition-all duration-500 animate-fade-in-up border border-slate-200/60"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="aspect-[4/3] w-full relative overflow-hidden bg-slate-200">
                    {!loadedImages[img.id] && (
                      <div className="absolute inset-0 animate-pulse bg-slate-300"></div>
                    )}
                    <img 
                      src={img.url} 
                      alt={img.title} 
                      onLoad={() => handleImageLoad(img.id)}
                      className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 ${loadedImages[img.id] ? 'opacity-100' : 'opacity-0'}`}
                      loading="lazy"
                    />
                    
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur text-slate-800 text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-sm transition-transform duration-300 group-hover:scale-105">
                      {img.category}
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex justify-between items-end">
                      <h3 className="font-semibold text-white truncate pr-4 text-sm drop-shadow-md" title={img.title}>
                        {img.title}
                      </h3>
                      <button 
                        onClick={() => handleDeleteImage(img.id)}
                        className="bg-white/20 hover:bg-red-500/90 text-white backdrop-blur-md p-2 rounded-full transition-colors duration-300 shrink-0"
                        title="Delete image"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab Content: External Requests */}
      {activeTab === 'requests' && (
        <div className="animate-fade-in-up flex-1">
          {externalApprovals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-slate-400">
              <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-sm border border-slate-100">
                <CheckCircle className="opacity-40 text-green-500" size={36} />
              </div>
              <p className="text-lg font-semibold text-slate-600">All caught up!</p>
              <p className="text-sm mt-1">There are no pending external image requests.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {externalApprovals.map((ext, index) => {
                const currentTag = approvalTags[ext.id] || 'Events';
                return (
                  <div 
                    key={ext.id} 
                    className={`flex flex-col md:flex-row items-start md:items-center gap-6 bg-white p-4 rounded-xl shadow-sm border border-slate-200 w-full transition-all duration-300
                      ${animatingOut === ext.id ? 'animate-slide-out-right pointer-events-none' : 'hover:shadow-md hover:border-[#003F87]/30 animate-fade-in-up'}`}
                    style={{ animationDelay: animatingOut === ext.id ? '0ms' : `${index * 50}ms` }}
                  >
                    {/* Thumbnail - Left */}
                    <div className="w-full md:w-32 h-32 md:h-24 shrink-0 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shadow-inner">
                      <img src={ext.url} alt="External Request" className="w-full h-full object-cover" />
                    </div>
                    
                    {/* Source - Middle */}
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Source</p>
                      <h3 className="text-base font-bold text-slate-800 truncate">{ext.source}</h3>
                    </div>
                    
                    {/* Tags & Actions - Right */}
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-6 shrink-0 w-full md:w-auto">
                      <div className="flex flex-wrap gap-2">
                        {tags.map(tag => (
                          <button
                            key={tag}
                            onClick={() => handleTagSelection(ext.id, tag)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                              currentTag === tag 
                                ? 'bg-[#003F87] text-white shadow-md shadow-blue-900/20 scale-[1.02]' 
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>

                      <div className="h-8 w-px bg-slate-200 hidden md:block"></div>

                      <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                        <button 
                          onClick={() => rejectExternalImage(ext.id)}
                          className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                        >
                          Reject
                        </button>
                        <button 
                          onClick={() => approveExternalImage(ext)}
                          className="px-5 py-2 text-xs font-bold rounded-xl bg-[#003F87] text-white hover:bg-blue-800 shadow-md shadow-blue-900/20 hover:-translate-y-0.5 transition-all flex items-center gap-2 whitespace-nowrap"
                        >
                          <Check size={14} />
                          Approve
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Upload Modal with animation */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-fade-in-up"
            style={{ animationDuration: '0.3s' }}
            onClick={() => setIsModalOpen(false)}
          ></div>
          
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col relative z-10 animate-scale-in">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Upload Media</h2>
                <p className="text-sm text-slate-500 mt-1">Add new images to your institutional gallery</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 p-2 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
              {/* Drag and Drop Zone */}
              <div 
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 ease-out cursor-pointer relative overflow-hidden group
                  ${dragActive 
                    ? 'border-[#003F87] bg-blue-50/50 scale-[0.98]' 
                    : 'border-slate-300 hover:border-[#003F87]/50 hover:bg-slate-50'}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current.click()}
              >
                <input 
                  ref={fileInputRef}
                  type="file" 
                  multiple 
                  accept="image/jpeg, image/png, image/webp" 
                  onChange={handleChange} 
                  className="hidden" 
                />
                
                <div className="bg-white w-16 h-16 rounded-full shadow-sm border border-slate-100 flex items-center justify-center mx-auto mb-4 group-hover:-translate-y-1 transition-transform duration-300">
                  <ImagePlus className={`transition-colors duration-300 ${dragActive ? 'text-[#003F87]' : 'text-slate-400 group-hover:text-[#003F87]'}`} size={32} />
                </div>
                
                <h3 className="text-lg font-bold text-slate-700 mb-2">
                  {dragActive ? 'Drop images now' : 'Drag & drop images here'}
                </h3>
                <p className="text-slate-500 mb-4">or click to browse from your computer</p>
                
                <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
                  <span className="bg-slate-100 px-2 py-1 rounded">JPG</span>
                  <span className="bg-slate-100 px-2 py-1 rounded">PNG</span>
                  <span className="bg-slate-100 px-2 py-1 rounded">WEBP</span>
                </div>
              </div>

              {/* Previews */}
              {pendingUploads.length > 0 && (
                <div className="mt-8 animate-fade-in-up">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
                      Selected Files <span className="bg-blue-100 text-[#003F87] px-2 py-0.5 rounded-full ml-2">{pendingUploads.length}</span>
                    </h3>
                  </div>
                  
                  <div className="space-y-3">
                    {pendingUploads.map((item, index) => (
                      <div 
                        key={item.id} 
                        className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white p-3 rounded-xl border border-slate-200 shadow-sm animate-fade-in-up hover:border-[#003F87]/30 transition-colors"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="w-24 h-20 shrink-0 rounded-lg overflow-hidden border border-slate-100 bg-slate-50">
                          <img src={item.url} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                        
                        <div className="flex-1 min-w-0 w-full">
                          <input 
                            type="text"
                            value={item.title}
                            onChange={(e) => {
                              setPendingUploads(prev => prev.map(p => p.id === item.id ? {...p, title: e.target.value} : p))
                            }}
                            className="text-sm font-semibold text-slate-800 w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-[#003F87] focus:outline-none transition-colors mb-3 px-1 py-0.5 truncate"
                            placeholder="Image Title"
                          />
                          <div className="flex flex-wrap gap-2">
                            {tags.map(tag => (
                              <button
                                key={tag}
                                onClick={() => updatePendingTag(item.id, tag)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                                  item.category === tag 
                                    ? 'bg-[#003F87] text-white shadow-md shadow-blue-900/20 scale-105' 
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
                                }`}
                              >
                                {tag}
                              </button>
                            ))}
                          </div>
                        </div>

                        <button 
                          onClick={() => removePendingUpload(item.id)}
                          className="p-2.5 text-slate-400 hover:text-white hover:bg-red-500 rounded-lg transition-all duration-200"
                          title="Remove image"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50 rounded-b-2xl shrink-0">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmUpload}
                disabled={pendingUploads.length === 0}
                className={`px-6 py-2.5 font-semibold rounded-xl flex items-center gap-2 transition-all duration-300 ${
                  pendingUploads.length > 0 
                    ? 'bg-[#003F87] text-white hover:bg-blue-800 shadow-lg shadow-blue-900/20 hover:-translate-y-0.5' 
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Upload size={18} />
                Confirm Upload
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GalleryContent;
