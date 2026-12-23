import { useNavigate, useParams } from 'react-router-dom';
import type { DrawingRecord } from '../types';
import { getTemplate } from '../domain/templates';
import { uid } from '../lib/utils';
import { useApp } from '../store/AppContext';
import { EmptyState, PageHeader } from '../components/ui';
import { ColoringStudio, type ColoringSavePayload } from '../components/drawing/ColoringStudio';
import { FreeDrawingPage } from './FreeDrawingPage';

function MissingArtwork({ message }: { message: string }) {
  const navigate = useNavigate();
  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page py-6">
        <PageHeader title="색칠놀이" backTo="/draw" />
        <EmptyState
          emoji="🎨"
          title="그림을 준비하지 못했어요"
          description={message}
          action={
            <button className="btn-primary" onClick={() => navigate('/draw')}>
              그림 고르러 가기
            </button>
          }
        />
      </div>
    </div>
  );
}

export function ColoringTemplatePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { saveDrawing } = useApp();
  const template = getTemplate(id);
  if (!template) return <MissingArtwork message="찾으려는 그림이 없어요. 다른 그림을 골라 주세요." />;

  const handleSave = (payload: ColoringSavePayload) => {
    const now = new Date().toISOString();
    const newId = uid('draw');
    const record: DrawingRecord = {
      id: newId,
      title: `${template.name} 그림`,
      origin: 'template',
      templateId: template.id,
      themeId: payload.themeId,
      fills: payload.fills,
      strokes: payload.strokes,
      sparkle: payload.sparkle,
      rendered: payload.rendered,
      colorsUsed: payload.colorsUsed,
      createdAt: now,
      updatedAt: now
    };
    saveDrawing(record);
    navigate(`/draw/complete/${newId}`, { replace: true });
  };

  return (
    <ColoringStudio
      template={template}
      initialFills={{}}
      initialStrokes={[]}
      initialSparkle={false}
      subtitle="색칠공부 · 자유롭게 색을 채워요"
      onSave={handleSave}
    />
  );
}

export function ColoringDraftPage() {
  const navigate = useNavigate();
  const { draft, setDraft, saveDrawing } = useApp();
  const template = getTemplate(draft?.templateId);
  if (!draft || !template) {
    return <MissingArtwork message="따라 그린 그림이 아직 없어요. 따라 그리기부터 시작해 볼까요?" />;
  }

  const handleSave = (payload: ColoringSavePayload) => {
    const now = new Date().toISOString();
    const newId = uid('draw');
    const record: DrawingRecord = {
      id: newId,
      title: `${template.name} 그림`,
      origin: draft.origin,
      templateId: template.id,
      themeId: payload.themeId,
      fills: payload.fills,
      strokes: payload.strokes,
      sparkle: payload.sparkle,
      rendered: payload.rendered,
      colorsUsed: payload.colorsUsed,
      createdAt: now,
      updatedAt: now
    };
    saveDrawing(record);
    setDraft(null);
    navigate(`/draw/complete/${newId}`, { replace: true });
  };

  return (
    <ColoringStudio
      template={template}
      initialFills={{}}
      initialStrokes={draft.strokes}
      initialSparkle={false}
      subtitle="따라 그린 선 위에 색을 채워요"
      onSave={handleSave}
      backTo="/draw"
    />
  );
}

export function EditDrawingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { drawings, saveDrawing } = useApp();
  const drawing = drawings.find((d) => d.id === id);

  if (!drawing) {
    return <MissingArtwork message="저장한 그림을 찾을 수 없어요. 갤러리에서 다시 골라 주세요." />;
  }

  if (!drawing.templateId) {
    return <FreeDrawingPage existing={drawing} />;
  }

  const template = getTemplate(drawing.templateId);
  if (!template) {
    return <MissingArtwork message="이 그림의 밑그림을 찾을 수 없어요." />;
  }

  const handleSave = (payload: ColoringSavePayload) => {
    const updated: DrawingRecord = {
      ...drawing,
      fills: payload.fills,
      strokes: payload.strokes,
      themeId: payload.themeId,
      sparkle: payload.sparkle,
      rendered: payload.rendered,
      colorsUsed: payload.colorsUsed,
      updatedAt: new Date().toISOString()
    };
    saveDrawing(updated);
    navigate(`/draw/complete/${drawing.id}`, { replace: true });
  };

  return (
    <ColoringStudio
      template={template}
      initialFills={drawing.fills}
      initialStrokes={drawing.strokes}
      initialThemeId={drawing.themeId}
      initialSparkle={drawing.sparkle}
      subtitle="이어서 꾸미기 · 저장한 그림을 더 멋지게"
      onSave={handleSave}
      backTo="/gallery"
    />
  );
}
