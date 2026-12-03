"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

interface WebGLBoundaryProps {
  children: ReactNode;
  onError: () => void;
  fallback: ReactNode;
}

interface WebGLBoundaryState {
  hasError: boolean;
}

export class WebGLBoundary extends Component<WebGLBoundaryProps, WebGLBoundaryState> {
  state: WebGLBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WebGLBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (process.env.NODE_ENV !== "production") {
      console.warn("The 3D scene could not start. The accessible static edition is active.", error.message, info.componentStack);
    }
    this.props.onError();
  }

  render(): ReactNode {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}
