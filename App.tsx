
import React, { useState, useRef } from 'react';
import { ReferenceImage, AspectRatio, StoryScene } from './types';
import { generateStoryPlot, generateSceneImage } from './services/geminiService';

const App: React.FC = () => {
  const [storyIdea, setStoryIdea] = useState<string>('');
  const [referenceImages, setReferenceImages] = useState<ReferenceImage[]>([]);
  const [numScenes, setNumScenes] = useState<number>(4);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.Widescreen);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [generatedScenes, setGeneratedScenes] = useState<StoryScene[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setReferenceImages(prev => [
          ...prev,
          { id: Math.random().toString(36).substr(2, 9), data: base64, mimeType: file.type }
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (id: string) => {
    setReferenceImages(prev => prev.filter(img => img.id !== id));
  };

  const handleDownload = (imageUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `messias-prime-scene-${index + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGenerate = async () => {
    if (!storyIdea.trim()) return alert("Please enter a story idea first.");
    
    setIsGenerating(true);
    setGeneratedScenes([]);
    
    try {
      setGenerationStep("Analyzing references and writing script...");
      const plots = await generateStoryPlot(storyIdea, numScenes, referenceImages);
      
      const newScenes: StoryScene[] = plots.map((p, idx) => ({
        id: idx,
        description: p
      }));
      setGeneratedScenes(newScenes);

      for (let i = 0; i < newScenes.length; i++) {
        setGenerationStep(`Painting scene ${i + 1} of ${newScenes.length}...`);
        const imageUrl = await generateSceneImage(newScenes[i].description, aspectRatio, referenceImages);
        
        setGeneratedScenes(prev => prev.map(s => 
          s.id === i ? { ...s, imageUrl } : s
        ));
      }

      setGenerationStep("Complete!");
    } catch (err) {
      console.error(err);
      setGenerationStep("Error occurred. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 sm:px-6">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold flex items-center justify-center gap-3">
          <span className="text-white">Messias Prime</span>
          <span className="text-[#e91e63]">História Completa</span>
        </h1>
        <p className="text-gray-400 mt-3 text-lg">Bring Your Stories to Life, One Scene at a Time</p>
        <div className="h-px w-full max-w-2xl bg-[#e91e63]/30 mx-auto mt-6"></div>
      </div>

      {/* Main UI Card */}
      <div className="w-full max-w-4xl bg-[#0d0d12] border border-[#222] rounded-2xl shadow-2xl p-6 md:p-8">
        <h2 className="text-2xl font-bold text-[#e91e63] mb-8">Create Your Story</h2>

        {/* Story Idea Section */}
        <div className="mb-8">
          <label className="block text-[#e91e63] text-sm font-semibold mb-2">Your Story Idea</label>
          <textarea
            value={storyIdea}
            onChange={(e) => setStoryIdea(e.target.value)}
            placeholder="A lone astronaut discovers a glowing forest on a distant moon..."
            className="w-full h-32 bg-[#1a1a24] border border-[#333] rounded-xl p-4 text-white focus:outline-none focus:border-[#e91e63] transition-colors resize-none placeholder-gray-600"
          />
        </div>

        {/* Image Upload Section */}
        <div className="mb-8">
          <label className="block text-[#e91e63] text-sm font-semibold mb-2">Reference Images (Characters, Scenery)</label>
          <div className="border-2 border-dashed border-[#333] rounded-xl p-6 bg-[#1a1a24]/50">
            <div className="flex flex-wrap gap-4 mb-4 min-h-[100px] justify-center">
              {referenceImages.map((img) => (
                <div key={img.id} className="relative group w-24 h-24 rounded-lg overflow-hidden border border-[#444]">
                  <img src={img.data} alt="Ref" className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeImage(img.id)}
                    className="absolute top-1 right-1 bg-black/70 hover:bg-[#e91e63] p-1 rounded-full text-white text-[10px] transition-colors"
                  >
                    ✕
                  </button>
                </div>
              ))}
              {referenceImages.length === 0 && (
                <div className="flex flex-col items-center justify-center text-gray-500 py-4">
                  <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <p className="text-sm">Upload file(s)</p>
                  <p className="text-[10px]">PNG, JPG up to 10MB</p>
                </div>
              )}
            </div>
            <div className="flex justify-center">
              <input
                type="file"
                multiple
                className="hidden"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-[#2a2a38] hover:bg-[#3a3a48] text-white px-6 py-2 rounded-lg font-semibold transition-all flex items-center gap-2 border border-[#444]"
              >
                {referenceImages.length > 0 ? 'Add More' : 'Add Images'}
              </button>
            </div>
          </div>
        </div>

        {/* Configuration Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          <div>
            <label className="block text-[#e91e63] text-sm font-semibold mb-4">Number of Scenes: {numScenes}</label>
            <input
              type="range"
              min="1"
              max="8"
              value={numScenes}
              onChange={(e) => setNumScenes(parseInt(e.target.value))}
              className="w-full h-2 bg-[#1a1a24] rounded-lg appearance-none cursor-pointer accent-[#e91e63]"
            />
          </div>
          <div>
            <label className="block text-[#e91e63] text-sm font-semibold mb-2">Aspect Ratio</label>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
              className="w-full bg-[#1a1a24] border border-[#333] rounded-xl p-3 text-white focus:outline-none focus:border-[#e91e63] cursor-pointer"
            >
              {Object.entries(AspectRatio).map(([key, value]) => (
                <option key={key} value={value}>{key} ({value})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Button */}
        <button
          disabled={isGenerating}
          onClick={handleGenerate}
          className="w-full bg-[#e91e63] hover:bg-[#d81b60] disabled:bg-[#444] text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98]"
        >
          {isGenerating ? (
            <div className="flex items-center gap-3">
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{generationStep}</span>
            </div>
          ) : (
            <>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.628.282a2 2 0 01-1.806 0l-.628-.282a6 6 0 00-3.86-.517l-2.387.477a2 2 0 00-1.022.547l-.34.34a2 2 0 000 2.828l1.246 1.246a2 2 0 002.828 0L12 14.5l3.246 3.246a2 2 0 002.828 0l1.246-1.246a2 2 0 000-2.828l-.34-.34z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Generate Story
            </>
          )}
        </button>
      </div>

      {/* Results Section */}
      {generatedScenes.length > 0 && (
        <div className="w-full max-w-6xl mt-16 space-y-12 mb-20">
          <h3 className="text-3xl font-bold text-center text-white mb-8 border-b border-[#222] pb-4">Generated Storyboard</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {generatedScenes.map((scene, idx) => (
              <div key={idx} className="bg-[#0d0d12] border border-[#222] rounded-2xl overflow-hidden shadow-xl hover:border-[#e91e63]/50 transition-colors">
                <div className="p-4 bg-[#1a1a24] border-b border-[#222] flex justify-between items-center">
                  <span className="text-[#e91e63] font-bold uppercase tracking-wider text-xs">Scene {idx + 1}</span>
                  {scene.imageUrl && (
                    <button
                      onClick={() => handleDownload(scene.imageUrl!, idx)}
                      className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-xs font-semibold"
                      title="Download this image"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download
                    </button>
                  )}
                </div>
                <div className="aspect-video relative bg-[#050505]">
                  {scene.imageUrl ? (
                    <img
                      src={scene.imageUrl}
                      alt={`Scene ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-700">
                      <svg className="w-12 h-12 mb-2 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-sm">Generating visual...</span>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <p className="text-gray-300 leading-relaxed italic">"{scene.description}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto py-8 text-gray-600 text-sm">
        © 2024 Messias Prime • Powered by Gemini AI
      </footer>
    </div>
  );
};

export default App;
