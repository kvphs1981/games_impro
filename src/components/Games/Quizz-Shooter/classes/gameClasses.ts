// classes/gameClasses.ts

import { MutableRefObject } from 'react';
import { FloatingPoints as IFloatingPoints, Cannon as ICannon, Enemy as IEnemy, Star as IStar, GameState } from '../types/gameTypes';

export class FloatingPoints implements IFloatingPoints {
    x: number;
    y: number;
    text: string;
    isPositive: boolean;
    opacity: number;
    scale: number;
    timer: number;

    constructor(x: number, y: number, text: string, isPositive: boolean) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.isPositive = isPositive;
        this.opacity = 1;
        this.scale = 1;
        this.timer = 0;
    }
}

export class Cannon implements ICannon {
    x: number;
    y: number;
    tx: number;
    ty: number;
    r: number;

    constructor(x: number, y: number, tx: number, ty: number) {
        this.x = x;
        this.y = y;
        this.tx = tx;
        this.ty = ty;
        this.r = 10;
    }
}

export class Enemy implements IEnemy {
    x: number;
    y: number;
    r: number;
    baseR: number;
    des: boolean;
    op: number;
    isCorrect: boolean;
    vx: number;
    vy: number;
    speed: number;
    optionText: string;
    fontSize: number;

    constructor(gameStateRef: MutableRefObject<GameState>) {
        const gs = gameStateRef.current;
        this.x = gs.stage.w/2;
        this.y = gs.stage.h/2; 
        this.r = 60;
        this.baseR = 60;
        this.des = false;
        this.op = 1;
        this.isCorrect = false;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.speed = 1.5;
        this.optionText = '';
        this.fontSize = 16;
    }
}

export class Star implements IStar {
    a: number;
    v: number;
    x: number;
    y: number;
    r: number;

    constructor(gameStateRef: MutableRefObject<GameState>) {
        const gs = gameStateRef.current;
        this.a = Math.random()*Math.PI*2;
        this.v = 3+Math.random()*5;
        this.x = gs.stage.w/2;
        this.y = gs.stage.h/2;
        this.r = 0.2;
    }
}