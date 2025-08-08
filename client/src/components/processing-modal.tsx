import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';

interface ProcessingModalProps {
  isOpen: boolean;
  progress: number;
  status: string;
}

export function ProcessingModal({ isOpen, progress, status }: ProcessingModalProps) {
  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Processing Recording</DialogTitle>
        </DialogHeader>
        
        <div className="text-center py-6">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Mixing audio tracks and preparing your video...
          </p>
          
          <div className="space-y-2">
            <Progress value={progress} className="w-full" />
            <p className="text-xs text-gray-500 dark:text-gray-400">{status}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
