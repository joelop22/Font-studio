const photoshop = require('photoshop');
const fs = require('uxp').storage.localFileSystem;
const status = document.getElementById('status');
const buttons = [document.getElementById('insert'), document.getElementById('replace')];

async function place(replace) {
    buttons.forEach(button => button.disabled = true);
    try {
        if (!photoshop.app.documents.length) throw new Error('Open a Photoshop document first.');
        if (replace) {
            const layer = photoshop.app.activeDocument.activeLayers[0];
            if (!layer || layer.kind !== photoshop.constants.LayerKind.SMARTOBJECT)
                throw new Error('Select a Smart Object layer to replace.');
        }
        const file = await fs.getFileForOpening({ types: ['png'], allowMultiple: false });
        if (!file) return;
        const token = fs.createSessionToken(file);
        await photoshop.core.executeAsModal(async () => {
            await photoshop.action.batchPlay([{
                _obj: replace ? 'placedLayerReplaceContents' : 'placeEvent',
                null: { _path: token, _kind: 'local' },
                _options: { dialogOptions: 'dontDisplay' }
            }], {});
        }, { commandName: replace ? 'Update TYPEVA artwork' : 'Insert TYPEVA artwork' });
        status.textContent = replace ? 'Smart Object contents replaced.' : 'TYPEVA artwork inserted as a Smart Object.';
    } catch (error) {
        status.textContent = error.message || String(error);
    } finally {
        buttons.forEach(button => button.disabled = false);
    }
}
buttons[0].addEventListener('click', () => place(false));
buttons[1].addEventListener('click', () => place(true));
