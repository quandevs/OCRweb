import { useState, useRef, useCallback, useEffect } from 'react'
import './App.css'
import { 
  Upload, 
  Image as ImageIcon, 
  FileText, 
  Copy, 
  Download, 
  Trash2, 
  Languages, 
  Sparkles,
  CheckCircle2,
  X,
  Camera,
  FileImage,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  Sun,
  Moon,
  Send
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Toaster } from '@/components/ui/sonner'
import Tesseract from 'tesseract.js'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface Language {
  code: string
  name: string
  nameNative: string
  flag: string
}

const languages: Language[] = [
  { code: 'khm', name: 'Khmer', nameNative: 'ភាសាខ្មែរ', flag: '🇰🇭' },
  { code: 'eng', name: 'English', nameNative: 'English', flag: '🇬🇧' },
  { code: 'fra', name: 'French', nameNative: 'Français', flag: '🇫🇷' },
  { code: 'chn_sim', name: 'Chinese (Simplified)', nameNative: '简体中文', flag: '🇨🇳' },
  { code: 'jpn', name: 'Japanese', nameNative: '日本語', flag: '🇯🇵' },
  { code: 'kor', name: 'Korean', nameNative: '한국어', flag: '🇰🇷' },
  { code: 'vie', name: 'Vietnamese', nameNative: 'Tiếng Việt', flag: '🇻🇳' },
]

function App() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [extractedText, setExtractedText] = useState<string>('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(languages[0])
  const [isDragging, setIsDragging] = useState(false)
  const [showClearDialog, setShowClearDialog] = useState(false)
  const [copySuccess, setCopySuccess] = useState(false)
  const [darkMode, setDarkMode] = useState(true)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Initialize dark mode from localStorage
  useEffect(() => {
    const savedMode = localStorage.getItem('darkMode')
    if (savedMode !== null) {
      setDarkMode(savedMode === 'true')
    }
  }, [])

  // Save dark mode preference
  useEffect(() => {
    localStorage.setItem('darkMode', darkMode.toString())
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  // Toggle dark mode
  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    toast.info(darkMode ? 'Light mode enabled' : 'Dark mode enabled')
  }

  // Handle file selection
  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file', {
        description: 'Supported formats: JPG, PNG, GIF, WebP, BMP'
      })
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File too large', {
        description: 'Maximum file size is 10MB'
      })
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string)
      setExtractedText('')
      toast.success('Image loaded successfully!')
    }
    reader.readAsDataURL(file)
  }, [])

  // Handle file input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFileSelect(file)
  }

  // Drag and drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFileSelect(file)
  }, [handleFileSelect])

  // Extract text using Tesseract.js
  const extractText = async () => {
    if (!selectedImage) return

    setIsProcessing(true)
    setProgress(0)
    setExtractedText('')

    try {
      const result = await Tesseract.recognize(
        selectedImage,
        selectedLanguage.code,
        {
          logger: (m) => {
            if (m.status === 'recognizing text') {
              setProgress(Math.round(m.progress * 100))
            }
          },
        }
      )

      setExtractedText(result.data.text)
      toast.success('Text extracted successfully!', {
        description: 'Your image has been converted to text'
      })
    } catch (error) {
      toast.error('Failed to extract text', {
        description: 'Please try again with a clearer image'
      })
      console.error('OCR Error:', error)
    } finally {
      setIsProcessing(false)
      setProgress(0)
    }
  }

  // Copy text to clipboard
  const copyToClipboard = async () => {
    if (!extractedText) return
    
    try {
      await navigator.clipboard.writeText(extractedText)
      setCopySuccess(true)
      toast.success('Text copied to clipboard!')
      setTimeout(() => setCopySuccess(false), 2000)
    } catch {
      toast.error('Failed to copy text')
    }
  }

  // Download text as file
  const downloadText = () => {
    if (!extractedText) return
    
    const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `extracted-text-${new Date().toISOString().slice(0, 10)}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    toast.success('Text downloaded!')
  }

  // Clear all data
  const clearAll = () => {
    setSelectedImage(null)
    setExtractedText('')
    setProgress(0)
    setShowClearDialog(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    toast.info('All data cleared')
  }

  // Trigger file input
  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'gradient-bg-dark' : 'gradient-bg-light'}`}>
      <Toaster position="top-center" richColors />
      
      {/* Header */}
      <header className={`sticky top-0 z-50 glass-effect border-b transition-colors duration-300 ${darkMode ? 'border-white/10' : 'border-black/10'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center glow-primary">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className={`text-xl font-bold transition-colors duration-300 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Khmer<span className="text-gradient">OCR</span>
              </h1>
              <p className={`text-xs hidden sm:block transition-colors duration-300 ${darkMode ? 'text-muted-foreground' : 'text-gray-500'}`}>
                Image to Text Converter
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Dark/Light Mode Toggle */}
            <Button
              variant="outline"
              size="icon"
              onClick={toggleDarkMode}
              className={`transition-colors duration-300 ${darkMode ? 'border-white/20 hover:bg-white/10' : 'border-gray-300 hover:bg-gray-100'}`}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-yellow-400" />
              ) : (
                <Moon className="w-4 h-4 text-blue-600" />
              )}
            </Button>

            {/* Telegram Link */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open('https://t.me/resourcebyquan', '_blank')}
              className={`gap-1.5 transition-colors duration-300 ${darkMode ? 'border-white/20 hover:bg-white/10' : 'border-gray-300 hover:bg-gray-100'}`}
            >
              <Send className="w-4 h-4 text-blue-500" />
              <span className="hidden sm:inline">Telegram</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className={`gap-2 transition-colors duration-300 ${darkMode ? 'border-white/20 hover:bg-white/10' : 'border-gray-300 hover:bg-gray-100'}`}>
                  <Languages className="w-4 h-4" />
                  <span className="hidden sm:inline">{selectedLanguage.flag}</span>
                  <span className="hidden md:inline">{selectedLanguage.name}</span>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => {
                      setSelectedLanguage(lang)
                      toast.info(`Language changed to ${lang.name}`)
                    }}
                    className="gap-3"
                  >
                    <span className="text-lg">{lang.flag}</span>
                    <div>
                      <p className="font-medium">{lang.name}</p>
                      <p className="text-xs text-muted-foreground">{lang.nameNative}</p>
                    </div>
                    {selectedLanguage.code === lang.code && (
                      <CheckCircle2 className="w-4 h-4 ml-auto text-primary" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-10 animate-slide-up">
          <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 transition-colors duration-300 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Extract Text from <span className="text-gradient">Any Image</span>
          </h2>
          <p className={`text-lg max-w-2xl mx-auto transition-colors duration-300 ${darkMode ? 'text-muted-foreground' : 'text-gray-600'}`}>
            Upload an image and convert it to editable text instantly. 
            Optimized for <span className="text-primary font-medium">Khmer language</span> with support for 100+ languages.
          </p>
        </div>

        {/* Upload Section */}
        {!selectedImage && (
          <Card className={`overflow-hidden animate-scale-in transition-colors duration-300 ${darkMode ? 'gradient-card border-white/10' : 'bg-white border-gray-200 shadow-lg'}`}>
            <CardContent className="p-8 sm:p-12">
              <div
                onClick={triggerFileInput}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
                  drop-zone rounded-2xl p-12 sm:p-16 text-center cursor-pointer
                  transition-all duration-300 ease-out
                  ${isDragging 
                    ? 'drag-over' 
                    : darkMode 
                      ? 'bg-white/5 hover:bg-white/10' 
                      : 'bg-blue-50/50 hover:bg-blue-100/50'
                  }
                `}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleInputChange}
                  className="hidden"
                />
                
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl gradient-primary flex items-center justify-center animate-float glow-primary">
                  <Upload className="w-10 h-10 text-white" />
                </div>
                
                <h3 className={`text-xl font-semibold mb-2 transition-colors duration-300 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Drop your image here
                </h3>
                <p className={`mb-6 transition-colors duration-300 ${darkMode ? 'text-muted-foreground' : 'text-gray-500'}`}>
                  or click to browse from your device
                </p>
                
                <div className="flex flex-wrap justify-center gap-3">
                  <Badge variant="secondary" className="gap-1.5">
                    <FileImage className="w-3 h-3" />
                    JPG
                  </Badge>
                  <Badge variant="secondary" className="gap-1.5">
                    <FileImage className="w-3 h-3" />
                    PNG
                  </Badge>
                  <Badge variant="secondary" className="gap-1.5">
                    <FileImage className="w-3 h-3" />
                    GIF
                  </Badge>
                  <Badge variant="secondary" className="gap-1.5">
                    <FileImage className="w-3 h-3" />
                    WebP
                  </Badge>
                </div>
                
                <p className={`text-xs mt-4 transition-colors duration-300 ${darkMode ? 'text-muted-foreground' : 'text-gray-400'}`}>
                  Maximum file size: 10MB
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Image Preview & Results */}
        {selectedImage && (
          <div className="grid lg:grid-cols-2 gap-6 animate-fade-in">
            {/* Image Preview Card */}
            <Card className={`overflow-hidden transition-colors duration-300 ${darkMode ? 'gradient-card border-white/10' : 'bg-white border-gray-200 shadow-lg'}`}>
              <div className={`p-4 border-b flex items-center justify-between transition-colors duration-300 ${darkMode ? 'border-white/10' : 'border-gray-200'}`}>
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-primary" />
                  <h3 className={`font-semibold transition-colors duration-300 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Image Preview</h3>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={triggerFileInput}
                    className={`transition-colors duration-300 ${darkMode ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}
                    title="Change image"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowClearDialog(true)}
                    className="hover:bg-destructive/20 hover:text-destructive"
                    title="Remove image"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              <CardContent className="p-4">
                <div className={`relative rounded-xl overflow-hidden transition-colors duration-300 ${darkMode ? 'bg-black/30' : 'bg-gray-100'}`}>
                  <img
                    src={selectedImage}
                    alt="Uploaded"
                    className="w-full h-auto max-h-[500px] object-contain"
                  />
                </div>
                
                <Button
                  onClick={extractText}
                  disabled={isProcessing}
                  className="w-full mt-4 gap-2 gradient-primary hover:opacity-90 text-white border-0"
                  size="lg"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Extracting... {progress}%
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Extract Text
                    </>
                  )}
                </Button>
                
                {isProcessing && (
                  <div className="mt-4">
                    <Progress value={progress} className="h-2" />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Extracted Text Card */}
            <Card className={`overflow-hidden transition-colors duration-300 ${darkMode ? 'gradient-card border-white/10' : 'bg-white border-gray-200 shadow-lg'}`}>
              <div className={`p-4 border-b flex items-center justify-between transition-colors duration-300 ${darkMode ? 'border-white/10' : 'border-gray-200'}`}>
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  <h3 className={`font-semibold transition-colors duration-300 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Extracted Text</h3>
                </div>
                {extractedText && (
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={copyToClipboard}
                      className={`gap-1.5 transition-colors duration-300 ${darkMode ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}
                    >
                      {copySuccess ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span className="hidden sm:inline">Copy</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={downloadText}
                      className={`gap-1.5 transition-colors duration-300 ${darkMode ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}
                    >
                      <Download className="w-4 h-4" />
                      <span className="hidden sm:inline">Download</span>
                    </Button>
                  </div>
                )}
              </div>
              
              <CardContent className="p-4">
                {extractedText ? (
                  <div className="relative">
                    <textarea
                      value={extractedText}
                      onChange={(e) => setExtractedText(e.target.value)}
                      className={`w-full h-[400px] lg:h-[500px] rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono text-sm leading-relaxed transition-colors duration-300 ${darkMode ? 'bg-black/30 text-foreground' : 'bg-gray-50 text-gray-900 border border-gray-200'}`}
                      placeholder="Extracted text will appear here..."
                      style={{ fontFamily: "'Noto Sans Khmer', 'Inter', monospace" }}
                    />
                  </div>
                ) : (
                  <div className={`h-[400px] lg:h-[500px] flex flex-col items-center justify-center transition-colors duration-300 ${darkMode ? 'text-muted-foreground' : 'text-gray-400'}`}>
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-colors duration-300 ${darkMode ? 'bg-white/5' : 'bg-gray-100'}`}>
                      <FileText className="w-8 h-8 opacity-50" />
                    </div>
                    <p className="text-center">
                      {isProcessing 
                        ? 'Processing your image...' 
                        : 'Click "Extract Text" to get started'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Features Section */}
        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Camera,
              title: 'High Accuracy',
              description: 'Advanced OCR technology for precise text recognition'
            },
            {
              icon: Languages,
              title: 'Multi-Language',
              description: 'Support for 100+ languages including Khmer'
            },
            {
              icon: Sparkles,
              title: 'Instant Results',
              description: 'Get your text extracted in seconds'
            },
            {
              icon: CheckCircle2,
              title: '100% Free',
              description: 'No registration required, unlimited conversions'
            }
          ].map((feature, index) => (
            <Card 
              key={index} 
              className={`hover:border-primary/50 transition-all duration-300 ${darkMode ? 'gradient-card border-white/10' : 'bg-white border-gray-200 shadow-md'}`}
            >
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-primary/20 flex items-center justify-center">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h4 className={`font-semibold mb-2 transition-colors duration-300 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{feature.title}</h4>
                <p className={`text-sm transition-colors duration-300 ${darkMode ? 'text-muted-foreground' : 'text-gray-500'}`}>{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tips Section */}
        <Card className={`mt-8 transition-colors duration-300 ${darkMode ? 'gradient-card border-white/10' : 'bg-white border-gray-200 shadow-md'}`}>
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h4 className={`font-semibold mb-2 transition-colors duration-300 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Tips for Best Results</h4>
                <ul className={`text-sm space-y-1 transition-colors duration-300 ${darkMode ? 'text-muted-foreground' : 'text-gray-500'}`}>
                  <li>• Use high-quality images with clear, readable text</li>
                  <li>• Ensure good lighting and minimal shadows on the text</li>
                  <li>• Avoid skewed or rotated images when possible</li>
                  <li>• For Khmer text, make sure characters are clearly visible</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className={`border-t mt-16 transition-colors duration-300 ${darkMode ? 'border-white/10' : 'border-gray-200'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <span className={`font-semibold transition-colors duration-300 ${darkMode ? 'text-white' : 'text-gray-900'}`}>KhmerOCR</span>
            </div>
            <p className={`text-sm text-center transition-colors duration-300 ${darkMode ? 'text-muted-foreground' : 'text-gray-500'}`}>
              Free online OCR tool for extracting text from images
            </p>
            <p className={`text-sm transition-colors duration-300 ${darkMode ? 'text-muted-foreground' : 'text-gray-500'}`}>
              Powered by <span className="text-primary">Tesseract.js</span>
            </p>
          </div>
        </div>
      </footer>

      {/* Clear Confirmation Dialog */}
      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent className={`transition-colors duration-300 ${darkMode ? 'gradient-card border-white/10' : 'bg-white border-gray-200'}`}>
          <AlertDialogHeader>
            <AlertDialogTitle className={`transition-colors duration-300 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Clear all data?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the uploaded image and all extracted text. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className={`transition-colors duration-300 ${darkMode ? 'border-white/20 hover:bg-white/10' : 'border-gray-300 hover:bg-gray-100'}`}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={clearAll}
              className="bg-destructive hover:bg-destructive/90"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default App
