import React from 'react';
import {compose} from 'redux';
import {DropTarget} from 'react-dnd';
import ItemTypes from '../constants/itemTypes';
import LaneHeader from './LaneHeader';
import connect from '../libs/connect';
import NoteActions from '../actions/NoteActions';
import LaneActions from '../actions/LaneActions';
import Notes from './Notes';

const Lane = ({
    connectDropTarget, lane, notes, LaneActions, NoteActions, ...props
}) => {

    const editNote = (id, task) => {
        NoteActions.update({id, task, editing: false});
    };

    const deleteNote = (noteId, e) => {
        e.stopPropagation();

        LaneActions.detachFromLane({
            laneId: lane.id,
            noteId
        });

        NoteActions.delete(noteId);
    };

    const activateNoteEdit = id => {
        NoteActions.update({id, editing: true});
    };
    return connectDropTarget(
        <div {...props}>
            <LaneHeader lane={lane} />
            <Notes
                notes={selectNotesByIds(notes, lane.notes)}
                onNoteClick={activateNoteEdit}
                onEdit={editNote}
                onDelete={deleteNote} />
        </div>
    );
};

function selectNotesByIds(allNotes, noteIds = []) {
    // `reduce` es un método poderoso que nos permite
    // agrupar datos. Puedes implementar filter` y `map`
    // dentro de él. Nosotros lo estamos usando para
    // concatenar notas cuyos id coincidan
    return noteIds.reduce((notes, id) =>
        // Concatena ids que encajen al resultado
        notes.concat(
            allNotes.filter(note => note.id === id)
        )
    , []);
}

const noteTarget = {
    hover(targetProps, monitor) {
        const sourceProps = monitor.getItem();
        const sourceId = sourceProps.id;

        // Si el carril destino no tiene notas
        // le damos la nota.
        //
        // `attachToLane` hace la limpieza necesaria
        // por defecto y garantiza que una nota sólo
        // pueda pertenecar a un carril
        if(!targetProps.lane.notes.length) {
            LaneActions.attachToLane({
                laneId: targetProps.lane.id,
                noteId: sourceId
            });
        }
    }
};

export default compose(
    DropTarget(ItemTypes.NOTE, noteTarget, connect => ({
        connectDropTarget: connect.dropTarget()
    })),
    connect(({notes}) => ({
        notes
    }), {
        NoteActions,
        LaneActions
    })
)(Lane)

