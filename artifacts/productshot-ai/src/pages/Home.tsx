import { useState, useEffect } from 'react';
import { Camera, Sparkles, Image as ImageIcon, Zap, Download, RefreshCcw, RotateCcw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/Header';
import { ImageUploader } from '@/components/ImageUploader';
import { PromptInput } from '@/components/PromptInput';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { SceneCard } from '@/components/SceneCard';
import { ExamplePrompts } from '@/components/ExamplePrompts';
import { useImageUpload } from '@/hooks/useImageUpload';
import { zipImages } from '@/utils/zipImages';
import { 
  useAnalyzeProduct, 
  useGenerateSceneImage,
  AnalyzeResult,
  GenerateResult
} from '@workspace/api-client-react';

export default function Home() {
  const { toast } = useToast();
  const { files, handleFiles, removeFile, clearFiles, maxFiles } = useImageUpload();
  const [prompt, setPrompt] = useState("");
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeResult, setAnalyzeResult] = useState<AnalyzeResult | null>(null);
  
  // State for scene generation
  const [sceneImages, setSceneImages] = useState<Record<string, {
    isLoading: boolean;
    data?: GenerateResult;
    error?: string;
  }>>({});

  const analyzeMutation = useAnalyzeProduct();
  const generateMutation = useGenerateSceneImage();

  const handleGenerate = async () => {
    if (files.length === 0) {
      toast({
        title: "No images",
        description: "Please upload at least one product image.",
        variant: "destructive"
      });
      return;
    }

    setIsAnalyzing(true);
    setAnalyzeResult(null);
    setSceneImages({});

    try {
      const payloadFiles = files.map(f => ({
        base64: f.base64!,
        mimeType: f.file.type
      }));

      const result = await analyzeMutation.mutateAsync({
        data: {
          images: payloadFiles,
          prompt: prompt || undefined
        }
      });

      setAnalyzeResult(result);
      
      // Start generating images for each scene
      const initialSceneState: Record<string, any> = {};
      result.scenes.forEach(scene => {
        initialSceneState[scene.label] = { isLoading: true };
      });
      setSceneImages(initialSceneState);

      // Generate in parallel
      await Promise.allSettled(
        result.scenes.map(scene => generateImageForScene(scene.label, scene.imagePrompt, payloadFiles[0]))
      );

    } catch (err: any) {
      console.error("Analysis failed:", err);
      toast({
        title: "Analysis failed",
        description: err?.message || "Could not analyze the product. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateImageForScene = async (sceneLabel: string, imagePrompt: string, referenceImage: { base64: string, mimeType: string }) => {
    setSceneImages(prev => ({
      ...prev,
      [sceneLabel]: { isLoading: true }
    }));

    try {
      const result = await generateMutation.mutateAsync({
        data: {
          sceneLabel,
          imagePrompt,
          referenceImage
        }
      });

      setSceneImages(prev => ({
        ...prev,
        [sceneLabel]: { isLoading: false, data: result }
      }));
    } catch (err: any) {
      setSceneImages(prev => ({
        ...prev,
        [sceneLabel]: { isLoading: false, error: err?.message || "Failed to generate image" }
      }));
    }
  };

  const handleDownloadAll = async () => {
    const completedImages = Object.entries(sceneImages)
      .filter(([_, state]) => state.data && !state.isLoading && !state.error)
      .map(([label, state]) => {
        const ext = state.data!.mimeType.split('/')[1] || 'png';
        return {
          base64: state.data!.b64Json,
          filename: `${label.toLowerCase().replace(/\s+/g, '-')}.${ext}`
        };
      });

    if (completedImages.length === 0) {
      toast({
        title: "No images ready",
        description: "There are no completed images to download yet.",
        variant: "destructive"
      });
      return;
    }

    try {
      await zipImages(completedImages, 'productshot-ai-scenes.zip');
    } catch (err) {
      toast({
        title: "Download failed",
        description: "Failed to create the zip file.",
        variant: "destructive"
      });
    }
  };

  const handleStartOver = () => {
    clearFiles();
    setPrompt("");
    setAnalyzeResult(null);
    setSceneImages({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasResults = !!analyzeResult;
  const isGeneratingAny = Object.values(sceneImages).some(s => s.isLoading);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/30">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-12 max-w-5xl">
        {!hasResults ? (
          <div className="max-w-2xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center space-y-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-white">
                Turn plain photos into <br/>
                <span className="neon-text-glow text-primary">cinematic lifestyle scenes</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg mx-auto">
                Drop your product photos, add an optional description, and let our AI generate professional, ready-to-publish e-commerce imagery.
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-6 md:p-8 space-y-8 relative overflow-hidden">
              {/* Background glow effect */}
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
              
              <ImageUploader 
                files={files} 
                onUpload={handleFiles} 
                onRemove={removeFile} 
                maxFiles={maxFiles} 
              />
              
              <div className="space-y-6">
                <PromptInput value={prompt} onChange={setPrompt} />
                <ExamplePrompts onSelect={setPrompt} />
              </div>

              <Button 
                size="lg" 
                className="w-full h-14 text-lg font-semibold neon-glow bg-primary hover:bg-primary/90 text-white rounded-xl transition-all duration-300"
                onClick={handleGenerate}
                disabled={files.length === 0 || isAnalyzing}
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Generate Images
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-10 animate-in fade-in duration-500">
            {/* Results Header */}
            <div className="glass-panel rounded-2xl p-6 md:p-8 border-l-4 border-l-primary relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <Zap className="w-32 h-32 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-white mb-2 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" /> Product Identified
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl">
                {analyzeResult.productSummary}
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <h3 className="text-2xl font-bold text-white neon-text-glow">Generated Scenes</h3>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button 
                  variant="outline" 
                  className="flex-1 sm:flex-none border-white/10 hover:bg-white/5 text-white"
                  onClick={handleStartOver}
                >
                  <RotateCcw className="w-4 h-4 mr-2" /> Start Over
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1 sm:flex-none border-white/10 hover:bg-white/5 text-white"
                  onClick={handleGenerate}
                  disabled={isGeneratingAny}
                >
                  <RefreshCcw className="w-4 h-4 mr-2" /> Regenerate
                </Button>
                <Button 
                  className="flex-1 sm:flex-none neon-glow bg-primary hover:bg-primary/90 text-white"
                  onClick={handleDownloadAll}
                  disabled={isGeneratingAny}
                >
                  <Download className="w-4 h-4 mr-2" /> Download All (ZIP)
                </Button>
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {analyzeResult.scenes.map((scene, i) => {
                const state = sceneImages[scene.label];
                return (
                  <div key={scene.label} className="animate-in fade-in slide-in-from-bottom-8" style={{ animationDelay: `${i * 150}ms`, animationFillMode: 'both' }}>
                    <SceneCard
                      label={scene.label}
                      description={scene.description}
                      isLoading={state?.isLoading}
                      error={state?.error}
                      base64={state?.data?.b64Json}
                      mimeType={state?.data?.mimeType}
                      onRetry={() => generateImageForScene(scene.label, scene.imagePrompt, { base64: files[0].base64!, mimeType: files[0].file.type })}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <LoadingOverlay isVisible={isAnalyzing} />
    </div>
  );
}
