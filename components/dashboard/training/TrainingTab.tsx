import React, { useState, useEffect } from 'react';
import { useApp } from '../../../App';
import { db } from '../../../lib/database';
import { 
  FileUp, 
  Link as LinkIcon, 
  Target, 
  Briefcase, 
  Plus, 
  Trash2, 
  Save, 
  Loader2, 
  Globe, 
  Package,
  CheckCircle2
} from 'lucide-react';

export const TrainingTab: React.FC = () => {
  const { tenantId } = useApp();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Business Info State
  const [businessInfo, setBusinessInfo] = useState({
    business_description: '',
    business_goals: ''
  });

  // Resources State
  const [resources, setResources] = useState<any[]>([]);
  const [newLink, setNewLink] = useState({ name: '', url: '' });
  const [isAddingLink, setIsAddingLink] = useState(false);

  // Products State
  const [products, setProducts] = useState<any[]>([]);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: 0,
    features: ['']
  });

  useEffect(() => {
    if (tenantId) {
      fetchData();
    }
  }, [tenantId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [infoRes, resourcesRes, productsRes] = await Promise.all([
        db.training.getTenantData(tenantId!),
        db.training.getResources(tenantId!),
        db.training.getProducts(tenantId!)
      ]);

      if (infoRes.data) {
        setBusinessInfo({
          business_description: infoRes.data.business_description || '',
          business_goals: infoRes.data.business_goals || ''
        });
      }
      setResources(resourcesRes.data || []);
      setProducts(productsRes.data || []);
    } catch (error) {
      console.error('Error fetching training data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveInfo = async () => {
    setSaving(true);
    try {
      await db.training.saveTenantData(tenantId!, businessInfo);
    } catch (error) {
      console.error('Error saving business info:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleAddLink = async () => {
    if (!newLink.name || !newLink.url) return;
    try {
      const { data } = await db.training.addResource(tenantId!, {
        name: newLink.name,
        type: 'link',
        url: newLink.url
      });
      if (data) {
        setResources([data, ...resources]);
        setNewLink({ name: '', url: '' });
        setIsAddingLink(false);
      }
    } catch (error) {
      console.error('Error adding link:', error);
    }
  };

  const handleDeleteResource = async (id: string) => {
    try {
      await db.training.deleteResource(id);
      setResources(resources.filter(r => r.id !== id));
    } catch (error) {
      console.error('Error deleting resource:', error);
    }
  };

  const handleAddProduct = async () => {
    if (!newProduct.name) return;
    try {
      const { data } = await db.training.saveProduct(tenantId!, {
        ...newProduct,
        features: newProduct.features.filter(f => f.trim() !== '')
      });
      if (data) {
        setProducts([data, ...products]);
        setNewProduct({ name: '', description: '', price: 0, features: [''] });
        setIsAddingProduct(false);
      }
    } catch (error) {
      console.error('Error adding product:', error);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await db.training.deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // In a real app, we'd upload to storage and extract text
    // For now, we'll simulate adding a file resource
    try {
      const { data } = await db.training.addResource(tenantId!, {
        name: file.name,
        type: 'file',
        content: `Content of ${file.name} (Simulated extraction)`
      });
      if (data) {
        setResources([data, ...resources]);
      }
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-8 lg:p-12 space-y-12 custom-scrollbar relative">
      <div className="max-w-5xl mx-auto space-y-12">
        
        {/* Business Context Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-normal text-black">Business Context</h2>
                <p className="text-[10px] font-normal text-slate-400">Define your core identity and objectives</p>
              </div>
            </div>
            <button 
              onClick={handleSaveInfo}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-[10px] font-normal hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-blue-200"
            >
              {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
              Save Context
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[9px] font-normal text-slate-400 ml-1">Business Description</label>
              <textarea 
                value={businessInfo.business_description}
                onChange={(e) => setBusinessInfo({ ...businessInfo, business_description: e.target.value })}
                placeholder="Describe your business, values, and unique selling proposition..."
                className="w-full h-40 bg-white border border-slate-100 rounded-2xl p-4 text-[13px] font-medium text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all resize-none shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-normal text-slate-400 ml-1">Business Goals</label>
              <textarea 
                value={businessInfo.business_goals}
                onChange={(e) => setBusinessInfo({ ...businessInfo, business_goals: e.target.value })}
                placeholder="What are your primary objectives for this quarter? (e.g., Increase lead conversion by 20%)"
                className="w-full h-40 bg-white border border-slate-100 rounded-2xl p-4 text-[13px] font-medium text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/20 transition-all resize-none shadow-sm"
              />
            </div>
          </div>
        </section>

        {/* Knowledge Resources Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-normal text-black">Knowledge Resources</h2>
                <p className="text-[10px] font-normal text-slate-400">Upload documents and links for AI training</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-xl text-[9px] font-normal text-slate-600 hover:bg-slate-50 transition-all active:scale-95 shadow-sm">
                <FileUp className="w-3 h-3" />
                Upload File
                <input type="file" className="hidden" onChange={handleFileUpload} />
              </label>
              <button 
                onClick={() => setIsAddingLink(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-xl text-[9px] font-normal text-slate-600 hover:bg-slate-50 transition-all active:scale-95 shadow-sm"
              >
                <LinkIcon className="w-3 h-3" />
                Add Link
              </button>
            </div>
          </div>

          {isAddingLink && (
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 animate-in fade-in slide-in-from-top-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <input 
                  type="text"
                  placeholder="Link Name (e.g., Pricing Page)"
                  value={newLink.name}
                  onChange={(e) => setNewLink({ ...newLink, name: e.target.value })}
                  className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-blue-500"
                />
                <input 
                  type="url"
                  placeholder="https://example.com/pricing"
                  value={newLink.url}
                  onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                  className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setIsAddingLink(false)}
                  className="px-4 py-2 text-[9px] font-normal text-slate-400"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddLink}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-[9px] font-normal hover:bg-indigo-700 transition-all"
                >
                  Add Resource
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {resources.map((resource) => (
              <div key={resource.id} className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm group hover:border-indigo-200 transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${resource.type === 'file' ? 'bg-blue-50 text-blue-600' : 'bg-indigo-50 text-indigo-600'}`}>
                      {resource.type === 'file' ? <FileUp className="w-4 h-4" /> : <LinkIcon className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="text-[11px] font-normal text-black truncate max-w-[150px]">{resource.name}</p>
                      <p className="text-[8px] font-normal text-slate-400">{resource.type}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDeleteResource(resource.id)}
                    className="p-1.5 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {resource.url && (
                  <p className="mt-2 text-[9px] text-blue-500 truncate font-medium">{resource.url}</p>
                )}
              </div>
            ))}
            {resources.length === 0 && (
              <div className="col-span-full py-12 border-2 border-dashed border-slate-100 rounded-[32px] flex flex-col items-center justify-center text-slate-300">
                <Globe className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-[10px] font-normal text-slate-400">No resources added yet</p>
              </div>
            )}
          </div>
        </section>

        {/* Product Offerings Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-normal text-black">Product Offerings</h2>
                <p className="text-[10px] font-normal text-slate-400">Define your products, pricing, and features</p>
              </div>
            </div>
            <button 
              onClick={() => setIsAddingProduct(true)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-[9px] font-normal hover:bg-emerald-700 transition-all active:scale-95 shadow-lg shadow-emerald-100"
            >
              <Plus className="w-3 h-3" />
              Build Offering
            </button>
          </div>

          {isAddingProduct && (
            <div className="bg-white border border-emerald-100 rounded-[32px] p-8 shadow-xl animate-in fade-in slide-in-from-top-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-normal text-slate-400 ml-1">Product Name</label>
                    <input 
                      type="text"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                      placeholder="e.g., Enterprise Growth Plan"
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-normal focus:outline-none focus:bg-white focus:border-emerald-500 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-normal text-slate-400 ml-1">Price (USD)</label>
                    <input 
                      type="number"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-bold focus:outline-none focus:bg-white focus:border-emerald-500 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-normal text-slate-400 ml-1">Description</label>
                    <textarea 
                      value={newProduct.description}
                      onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                      placeholder="What makes this offering unique?"
                      className="w-full h-32 bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs font-medium focus:outline-none focus:bg-white focus:border-emerald-500 transition-all resize-none"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="text-[9px] font-normal text-slate-400 ml-1">Key Features</label>
                  <div className="space-y-3">
                    {newProduct.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input 
                          type="text"
                          value={feature}
                          onChange={(e) => {
                            const newFeatures = [...newProduct.features];
                            newFeatures[idx] = e.target.value;
                            setNewProduct({ ...newProduct, features: newFeatures });
                          }}
                          placeholder="Feature description..."
                          className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:bg-white focus:border-emerald-500 transition-all"
                        />
                        <button 
                          onClick={() => {
                            const newFeatures = newProduct.features.filter((_, i) => i !== idx);
                            setNewProduct({ ...newProduct, features: newFeatures });
                          }}
                          className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button 
                      onClick={() => setNewProduct({ ...newProduct, features: [...newProduct.features, ''] })}
                      className="flex items-center gap-2 text-[9px] font-normal text-emerald-600 hover:text-emerald-700 transition-colors ml-1"
                    >
                      <Plus className="w-3 h-3" />
                      Add Feature
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-4">
                <button 
                  onClick={() => setIsAddingProduct(false)}
                  className="px-6 py-3 text-[10px] font-normal text-slate-400"
                >
                  Discard
                </button>
                <button 
                  onClick={handleAddProduct}
                  className="px-8 py-3 bg-emerald-600 text-white rounded-2xl text-[10px] font-normal hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                >
                  Save Offering
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm group hover:border-emerald-200 transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleDeleteProduct(product.id)}
                    className="p-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-normal text-black">{product.name}</h3>
                    <p className="text-xs font-normal text-emerald-600">${product.price.toLocaleString()}</p>
                  </div>
                </div>
                <p className="text-[13px] text-slate-500 leading-relaxed mb-6">{product.description}</p>
                <div className="space-y-2">
                  {product.features?.map((feature: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 text-[11px] font-normal text-slate-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <div className="col-span-full py-16 border-2 border-dashed border-slate-100 rounded-[48px] flex flex-col items-center justify-center text-slate-300">
                <Package className="w-12 h-12 mb-4 opacity-20" />
                <p className="text-xs font-normal text-slate-400">No product offerings defined</p>
              </div>
            )}
          </div>
        </section>

      </div>
    </div>
  );
};
