import { SLIDE_WIDTH, SLIDE_HEIGHT } from '../../constants.js';
import { useWorkspace } from '../../hooks/useWorkspace.js';
import SlideProperties from '../SlideProperties/SlideProperties.js';
import { getBackgroundStyle } from '../../functions/background.js';
import type { Slide } from '../../types.js';
import SlideObject from '../SlideObject/SlideObject.js';
import TextStylePanel from '../TextStylePanel/TextStylePanel.js';
import styles from './Workspace.module.css';

type WorkspaceProps = {
    slide: Slide;
    toolbarContainer: HTMLDivElement | null;
};

function Workspace({ slide, toolbarContainer }: WorkspaceProps) {
    const {
        background,
        objects,
        setPreview,
        workspace,
        scale,
        selectedObjectIds,
        selectedObject,
        handleSelect,
        handleWorkspaceClick,
        slideRef,
        handleDragStart,
        handleMouseDownCapture,
        handleClickCapture,
        handleResizeEnd,
        handleTextChange,
    } = useWorkspace(slide);

    return (
        <div
            ref={workspace}
            className={styles.workspace}
            onClick={handleWorkspaceClick}
            onMouseDownCapture={handleMouseDownCapture}
            onClickCapture={handleClickCapture}
        >
            {selectedObject?.type === 'text' && (
                <TextStylePanel key={selectedObject.id} slideId={slide.id} object={selectedObject} />
            )}
            <div
                ref={slideRef}
                className={styles.currentSlide}
                style={{
                    ...getBackgroundStyle(background),
                    width: SLIDE_WIDTH * scale,
                    height: SLIDE_HEIGHT * scale,
                }}
                onClick={handleWorkspaceClick}
            >
                {toolbarContainer && selectedObjectIds.length === 0 && (
                    <SlideProperties
                        toolbarContainer={toolbarContainer}
                        slide={slide}
                        onPreview={setPreview}
                    />
                )}
                {objects.map((object) => {
                    const isSelected = selectedObjectIds.includes(object.id);
                    return (
                        <SlideObject
                            key={object.id}
                            object={object}
                            scale={scale}
                            isSelected={isSelected}
                            onSelect={handleSelect}
                            onDragStart={isSelected ? handleDragStart : undefined}
                            onResizeEnd={handleResizeEnd}
                            onTextChange={handleTextChange}
                        />
                    );
                })}
            </div>
        </div>
    );
}

export default Workspace;
