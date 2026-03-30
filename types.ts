
export interface InspectionResult {
  status: 'passed' | 'failed' | 'warning';
  confidence: number;
  defects: string[];
  description: string;
}

export enum AppTab {
  Dashboard = 'dashboard',
  VisualInspection = 'inspection',
  TechnicalAssistant = 'assistant',
  LiveExpert = 'live',
  MarketIntelligence = 'intelligence',
  DesignGen = 'design',
  Goover = 'goover',
  Liner = 'liner',
  Cookbook = 'cookbook',
  AcademicResearch = 'academic'
}

export interface GroundingLink {
  uri: string;
  title: string;
}
