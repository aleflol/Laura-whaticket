import React from "react";
import { X } from "lucide-react";
import { Button } from "./button";

const Dialog = ({ open, onClose, children }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div 
        className="fixed inset-0 backdrop-blur-sm"
        onClick={onClose}
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      />
      
      {/* Modal Content */}
      <div 
        className="relative w-full max-w-[50vw] mx-4 max-h-[90vh] overflow-hidden"
        style={{ 
          backgroundColor: '#FFFFFF',
          border: '1px solid #DDDDDD', 
          borderRadius: '12px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
        }}
      >
        {children}
      </div>
    </div>
  );
};

const DialogHeader = ({ children, className = "" }) => (
  <div 
    className={`flex items-center justify-between p-6 border-b ${className}`}
    style={{ 
      borderColor: '#DDDDDD',
      backgroundColor: '#F9F9F9'
    }}
  >
    {children}
  </div>
);

const DialogTitle = ({ children, className = "" }) => (
  <h2 
    className={`text-xl font-bold ${className}`}
    style={{ 
      color: '#1E1E1E',
      fontSize: '18px',
      fontWeight: '600',
      fontFamily: 'Inter, sans-serif'
    }}
  >
    {children}
  </h2>
);

const DialogClose = ({ onClose, className = "" }) => (
  <Button
    variant="ghost"
    size="sm"
    onClick={onClose}
    className={`h-8 w-8 p-0 hover:bg-gray-100 ${className}`}
  >
    <X className="h-4 w-4" style={{ color: '#5E5E5E' }} />
  </Button>
);

const DialogContent = ({ children, className = "" }) => (
  <div 
    className={`p-0 overflow-y-auto max-h-[60vh] ${className}`}
    style={{ backgroundColor: '#FFFFFF' }}
  >
    {children}
  </div>
);

const DialogDescription = ({ children, className = "" }) => (
  <p 
    className={`text-sm mt-2 ${className}`}
    style={{ 
      color: '#5E5E5E',
      fontSize: '14px',
      lineHeight: '1.5',
      fontFamily: 'Inter, sans-serif'
    }}
  >
    {children}
  </p>
);

const DialogFooter = ({ children, className = "" }) => (
  <div 
    className={`flex items-center justify-end gap-3 px-6 border-t ${className}`}
    style={{ 
      borderColor: '#DDDDDD',
      backgroundColor: '#F9F9F9',
      paddingTop: '2rem !important',
      paddingBottom: '2rem !important'
    }}
  >
    {children}
  </div>
);

export {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogContent,
  DialogFooter,
};