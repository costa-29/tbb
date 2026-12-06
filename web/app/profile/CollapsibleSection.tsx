"use client";

import { useState } from "react";

export default function CollapsibleSection({ 
  title, 
  children, 
  defaultOpen = false 
}: { 
  title: string, 
  children: React.ReactNode, 
  defaultOpen?: boolean 
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="card shadow-sm border-0 mt-4">
      <div 
        className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center" 
        style={{ cursor: "pointer" }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <h4 className="fw-bold m-0 text-primary">{title}</h4>
        <button className="btn btn-sm btn-outline-primary rounded-circle" style={{ width: "35px", height: "35px" }}>
          {isOpen ? "−" : "+"}
        </button>
      </div>
      
      {isOpen && (
        <div className="card-body border-top pt-3">
          {children}
        </div>
      )}
    </div>
  );
}