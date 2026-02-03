sap.ui.define([
    "sap/ui/core/UIComponent",
    "com/rockman/zmmmanagepurchaseorder/model/models"
], (UIComponent, models) => {
    "use strict";

    return UIComponent.extend("com.rockman.zmmmanagepurchaseorder.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");
            this.setModel(models.createViewModel(), "viewModel");

            // enable routing
            this.getRouter().initialize();
        }
    });
});