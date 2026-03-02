export class Boot extends Phaser.Scene
{
    constructor ()
    {
        super('Boot');
    }

    preload ()
    {
        //  The Boot Scene is typically used to load in any assets you require for your Preloader, such as a game logo or background.
        //  The smaller the file size of the assets, the better, as the Boot Scene itself has no preloader.

        this.load.image('background', 'assets/bg_v1.png');
        this.load.image('snake-head','assets/snake/head.png');
        this.load.image('snake-neck','assets/snake/neck.png');
        this.load.image('snake-body','assets/snake/body.png');
        this.load.image('snake-ass','assets/snake/ass.png');
        this.load.image('ben1','assets/snake/ben1.png');
        this.load.image('ben2','assets/snake/ben2.png');
        this.load.image('ben3','assets/snake/ben3.png');
        this.load.image('andrew1','assets/snake/andrew1.png');
        this.load.image('andrew2','assets/snake/andrew2.png');
        this.load.image('andrew3','assets/snake/andrew3.png');
        this.load.image('owen1','assets/snake/owen1.png');

        this.load.audio('intro', 'assets/audio/intro.mp3')
        this.load.audio('gameloop1', 'assets/audio/gameloop1.mp3')
        this.load.audio('gameloop2', 'assets/audio/gameloop2.mp3')
        this.load.audio('gameover', 'assets/audio/gameover.mp3')
        this.load.audio('chomp', 'assets/audio/chomp.mp3')
    }

    create ()
    {
        this.scene.start('Preloader');
    }
}
