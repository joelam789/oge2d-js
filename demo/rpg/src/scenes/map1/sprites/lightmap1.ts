
export class SpriteLightMap1 {

    static filter: any;

    // the same as PIXI's default filter vertex shader
    static readonly shaderVert = `
        in vec2 aPosition;
        out vec2 vTextureCoord;

        uniform vec4 uInputSize;
        uniform vec4 uOutputFrame;
        uniform vec4 uOutputTexture;

        vec4 filterVertexPosition( void )
        {
            vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;

            position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
            position.y = position.y * (2.0*uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;

            return vec4(position, 0.0, 1.0);
        }

        vec2 filterTextureCoord( void )
        {
            return aPosition * (uOutputFrame.zw * uInputSize.zw);
        }

        void main(void)
        {
            gl_Position = filterVertexPosition();
            vTextureCoord = filterTextureCoord();
        }
    `;

    static readonly shaderFrag4Mouse = `
        precision highp float;

        in vec2 vTextureCoord;
        out vec4 finalColor;

        uniform vec2 uMouse;
        uniform vec4 uInputSize;
        uniform vec4 uOutputFrame;
        uniform sampler2D uTexture;

        void main() {
            vec4 color = texture(uTexture, vTextureCoord);
            vec2 screenPos = vTextureCoord * uInputSize.xy + uOutputFrame.xy;
            float dist = distance(uMouse, screenPos);
            float rv = 64.0;
            if (dist <= rv) {
                float av = color.a - (rv - dist) / rv;
                if (av > 1.0) av = 1.0;
                if (av < 0.0) av = 0.0;
                finalColor = vec4(color.r, color.g, color.b, av);
            } else {
                finalColor = color;
            }
        }
    `;

    static readonly shaderFrag4Sprite = `
        precision highp float;

        in vec2 vTextureCoord;
        out vec4 finalColor;

        uniform vec2 uStagePos;
        uniform vec2 uSpritePos;
        uniform vec4 uInputSize;
        uniform vec4 uOutputFrame;
        uniform sampler2D uTexture;

        void main() {
            vec4 color = texture(uTexture, vTextureCoord);
            vec2 pointPos = vTextureCoord * uInputSize.xy + uOutputFrame.xy + uStagePos;
            float dist = distance(pointPos, uSpritePos);
            float rv = 64.0;
            if (dist <= rv) {
                float av = color.a - (rv - dist) / rv;
                if (av > 1.0) av = 1.0;
                if (av < 0.0) av = 0.0;
                finalColor = vec4(color.r, color.g, color.b, av);
            } else {
                finalColor = color;
            }
        }
    `;

    onSceneActivate(sprite) {
        //sprite.script.base.onSceneActivate(sprite);
        //console.log("onSceneActivate", sprite, sprite.get("display").object, sprite.scene.get("stage").x);
        let filters = sprite.get("display").object.filters;
        if (!filters || filters.length <= 0) {
            //SpriteLightMap1.filter = PIXI.Filter.from({
            //    gl: { vertex: SpriteLightMap1.shaderVert, fragment: SpriteLightMap1.shaderFrag4Mouse },
            //    resources: { lightUniforms: { uMouse: { value: new Float32Array(2), type: "vec2<f32>" } } },
            //});
            SpriteLightMap1.filter = PIXI.Filter.from({
                gl: { vertex: SpriteLightMap1.shaderVert, fragment: SpriteLightMap1.shaderFrag4Sprite },
                resources: {
                    lightUniforms: {
                        uStagePos: { value: new Float32Array(2), type: "vec2<f32>" },
                        uSpritePos: { value: new Float32Array(2), type: "vec2<f32>" },
                    },
                },
            });
            sprite.get("display").object.filters = [SpriteLightMap1.filter];
        }
    }

    onUpdate(sprite) {
        //let interaction = sprite.scene.sys("mouse")?.getInteraction();
        //if (interaction) {
        //    let uniforms = SpriteLightMap1.filter.resources.lightUniforms.uniforms;
        //    uniforms.uMouse[0] = interaction.pointer.global.x;
        //    uniforms.uMouse[1] = interaction.pointer.global.y;
        //}
        let rpg = sprite.scene.get("rpg");
        let spr = rpg ? sprite.scene.spr(rpg.player) : null;
        if (spr) {
            let uniforms = SpriteLightMap1.filter.resources.lightUniforms.uniforms;
            uniforms.uStagePos[0] = sprite.scene.get("stage").x;
            uniforms.uStagePos[1] = sprite.scene.get("stage").y;
            uniforms.uSpritePos[0] = spr.get("stage").x;
            uniforms.uSpritePos[1] = spr.get("stage").y;
        }
    }

}
