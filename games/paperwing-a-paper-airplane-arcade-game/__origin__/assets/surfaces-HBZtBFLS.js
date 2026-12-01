var e=`
float caSwashHash(vec2 p) {
	vec3 q = fract(p.xyx * vec3(0.1031, 0.1030, 0.0973));
	q += dot(q, q.yzx + 33.33);
	return fract((q.x + q.y) * q.z);
}

float caSwashExcursion(float phase) {
	return -0.34 * cos(phase) - 0.085 * cos(2.0 * phase + 0.35);
}

float caBubbleLace(vec2 p) {
	vec2 cell = floor(p);
	vec2 f = fract(p);
	float d1 = 5.0;
	float d2 = 5.0;
	for (int j = -1; j <= 1; j++) {
		for (int i = -1; i <= 1; i++) {
			vec2 id = vec2(float(i), float(j));
			vec2 rnd = vec2(caSwashHash(cell + id), caSwashHash(cell + id + vec2(19.0, 7.0)));
			vec2 q = id + 0.13 + 0.74 * rnd - f;
			float d = dot(q, q);
			if (d < d1) {
				d2 = d1;
				d1 = d;
			} else {
				d2 = min(d2, d);
			}
		}
	}
	return 1.0 - smoothstep(0.02, 0.14, sqrt(max(d2, 0.0)) - sqrt(max(d1, 0.0)));
}
`;export{e as t};