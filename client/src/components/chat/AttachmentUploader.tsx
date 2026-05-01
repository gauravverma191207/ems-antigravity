import React, { useRef, useState } from 'react';
import { Upload, X, File, FileText, FileCode, Image as ImageIcon, Video } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

interface AttachmentFile {
    id: string;
    file: File;
    preview?: string;
    type: 'image' | 'document' | 'video' | 'code' | 'pdf';
}

interface AttachmentUploaderProps {
    onAttach: (files: AttachmentFile[]) => void;
    onClose: () => void;
}

export const AttachmentUploader: React.FC<AttachmentUploaderProps> = ({ onAttach, onClose }) => {
    const [files, setFiles] = useState<AttachmentFile[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const getFileType = (file: File): AttachmentFile['type'] => {
        if (file.type.startsWith('image/')) return 'image';
        if (file.type.startsWith('video/')) return 'video';
        if (file.type === 'application/pdf') return 'pdf';
        if (file.name.match(/\.(js|ts|tsx|jsx|py|java|cpp|c|go|rs)$/)) return 'code';
        return 'document';
    };

    const getFileIcon = (type: AttachmentFile['type']) => {
        switch (type) {
            case 'image': return <ImageIcon size={20} />;
            case 'video': return <Video size={20} />;
            case 'code': return <FileCode size={20} />;
            case 'pdf': return <FileText size={20} />;
            default: return <File size={20} />;
        }
    };

    const handleFiles = (fileList: FileList) => {
        const newFiles: AttachmentFile[] = Array.from(fileList).map(file => {
            const type = getFileType(file);
            const attachmentFile: AttachmentFile = {
                id: Math.random().toString(36).substr(2, 9),
                file,
                type
            };

            // Create preview for images
            if (type === 'image') {
                const reader = new FileReader();
                reader.onload = (e) => {
                    attachmentFile.preview = e.target?.result as string;
                    setFiles(prev => [...prev]);
                };
                reader.readAsDataURL(file);
            }

            return attachmentFile;
        });

        setFiles(prev => [...prev, ...newFiles]);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const removeFile = (id: string) => {
        setFiles(prev => prev.filter(f => f.id !== id));
    };

    const handleSubmit = () => {
        if (files.length > 0) {
            onAttach(files);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-background border border-border rounded-lg w-full max-w-2xl max-h-[80vh] flex flex-col">
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h3 className="text-lg font-semibold text-foreground">Attach Files</h3>
                    <Button variant="ghost" size="icon" onClick={onClose}>
                        <X size={20} />
                    </Button>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                    <div
                        className={cn(
                            "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                            isDragging ? "border-primary bg-primary/5" : "border-border"
                        )}
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={() => setIsDragging(false)}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-sm text-muted-foreground">
                            Drag and drop files here, or click to browse
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                            Supports: Images, Videos, Documents, Code, PDFs
                        </p>
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            className="hidden"
                            onChange={(e) => e.target.files && handleFiles(e.target.files)}
                        />
                    </div>

                    {files.length > 0 && (
                        <div className="mt-4 space-y-2">
                            <p className="text-sm font-medium text-foreground">Selected Files ({files.length})</p>
                            {files.map(file => (
                                <div key={file.id} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                                    <div className="flex-shrink-0">
                                        {file.preview ? (
                                            <img src={file.preview} alt={file.file.name} className="w-12 h-12 rounded object-cover" />
                                        ) : (
                                            <div className="w-12 h-12 rounded bg-primary/10 flex items-center justify-center text-primary">
                                                {getFileIcon(file.type)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-foreground truncate">{file.file.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {(file.file.size / 1024).toFixed(1)} KB • {file.type}
                                        </p>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => removeFile(file.id)}>
                                        <X size={16} />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-3 p-4 border-t border-border">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button variant="default" onClick={handleSubmit} disabled={files.length === 0}>
                        Attach {files.length > 0 && `(${files.length})`}
                    </Button>
                </div>
            </div>
        </div>
    );
};
