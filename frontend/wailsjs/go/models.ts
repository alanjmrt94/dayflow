export namespace domain {
	
	export class ChecklistItem {
	    text: string;
	    checked: boolean;
	
	    static createFrom(source: any = {}) {
	        return new ChecklistItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.text = source["text"];
	        this.checked = source["checked"];
	    }
	}
	export class Point {
	    x: number;
	    y: number;
	
	    static createFrom(source: any = {}) {
	        return new Point(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.x = source["x"];
	        this.y = source["y"];
	    }
	}
	export class MarkerStroke {
	    id: string;
	    color: string;
	    ink?: string;
	    points: Point[];
	    width: number;
	    opacity: number;
	    worn: boolean;
	    tool?: string;
	    strength?: number;
	    strengths?: number[];
	    inks?: number[];
	    widths?: number[];
	    blots?: Point[];
	
	    static createFrom(source: any = {}) {
	        return new MarkerStroke(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.color = source["color"];
	        this.ink = source["ink"];
	        this.points = this.convertValues(source["points"], Point);
	        this.width = source["width"];
	        this.opacity = source["opacity"];
	        this.worn = source["worn"];
	        this.tool = source["tool"];
	        this.strength = source["strength"];
	        this.strengths = source["strengths"];
	        this.inks = source["inks"];
	        this.widths = source["widths"];
	        this.blots = this.convertValues(source["blots"], Point);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class MonthCell {
	    date: string;
	    lines: string[];
	
	    static createFrom(source: any = {}) {
	        return new MonthCell(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.date = source["date"];
	        this.lines = source["lines"];
	    }
	}
	export class MonthPlan {
	    monthId: string;
	    cells: MonthCell[];
	    marginNotes: string[];
	    strokes: MarkerStroke[];
	
	    static createFrom(source: any = {}) {
	        return new MonthPlan(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.monthId = source["monthId"];
	        this.cells = this.convertValues(source["cells"], MonthCell);
	        this.marginNotes = source["marginNotes"];
	        this.strokes = this.convertValues(source["strokes"], MarkerStroke);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class Settings {
	    themeId: string;
	    soundEnabled: boolean;
	    defaultView: string;
	    markerColor: string;
	    markerRedHex?: string;
	    markerBlueHex?: string;
	    markerGreenHex?: string;
	    autoCapitalize: boolean;
	    guideSeen: boolean;
	    windowWidth?: number;
	    windowHeight?: number;
	    drawTool?: string;
	    drawMode: boolean;
	    grandmaAlmanac: boolean;
	    uiLanguage?: string;
	
	    static createFrom(source: any = {}) {
	        return new Settings(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.themeId = source["themeId"];
	        this.soundEnabled = source["soundEnabled"];
	        this.defaultView = source["defaultView"];
	        this.markerColor = source["markerColor"];
	        this.markerRedHex = source["markerRedHex"];
	        this.markerBlueHex = source["markerBlueHex"];
	        this.markerGreenHex = source["markerGreenHex"];
	        this.autoCapitalize = source["autoCapitalize"];
	        this.guideSeen = source["guideSeen"];
	        this.windowWidth = source["windowWidth"];
	        this.windowHeight = source["windowHeight"];
	        this.drawTool = source["drawTool"];
	        this.drawMode = source["drawMode"];
	        this.grandmaAlmanac = source["grandmaAlmanac"];
	        this.uiLanguage = source["uiLanguage"];
	    }
	}
	export class ThemeInfo {
	    id: string;
	    name: string;
	    description: string;
	    layout: string;
	
	    static createFrom(source: any = {}) {
	        return new ThemeInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.description = source["description"];
	        this.layout = source["layout"];
	    }
	}
	export class WeekPlan {
	    weekId: string;
	    themeId: string;
	    days: Record<string, Array<string>>;
	    important: string[];
	    mustDo: string[];
	    goals: ChecklistItem[];
	    birthdays: string[];
	    shopping: ChecklistItem[];
	    dontForget: ChecklistItem[];
	    notes: string[];
	    strokes: MarkerStroke[];
	
	    static createFrom(source: any = {}) {
	        return new WeekPlan(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.weekId = source["weekId"];
	        this.themeId = source["themeId"];
	        this.days = source["days"];
	        this.important = source["important"];
	        this.mustDo = source["mustDo"];
	        this.goals = this.convertValues(source["goals"], ChecklistItem);
	        this.birthdays = source["birthdays"];
	        this.shopping = this.convertValues(source["shopping"], ChecklistItem);
	        this.dontForget = this.convertValues(source["dontForget"], ChecklistItem);
	        this.notes = source["notes"];
	        this.strokes = this.convertValues(source["strokes"], MarkerStroke);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}

}

